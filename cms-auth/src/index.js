// Minimal GitHub OAuth proxy for Sveltia CMS (https://sister.works/admin/).
// Required secrets (set via `wrangler secret put`):
//   GITHUB_CLIENT_ID
//   GITHUB_CLIENT_SECRET

const ALLOWED_ORIGIN = "https://sister.works";

function htmlCallback(status, payload) {
  const msg = `authorization:github:${status}:${JSON.stringify(payload)}`;
  return new Response(
    `<!doctype html><script>
      (function () {
        function receiveMessage(e) {
          if (e.origin !== "${ALLOWED_ORIGIN}") return;
          window.opener.postMessage(${JSON.stringify(msg)}, e.origin);
          window.removeEventListener("message", receiveMessage, false);
        }
        window.addEventListener("message", receiveMessage, false);
        window.opener.postMessage("authorizing:github", "*");
      })();
    </script>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/auth") {
      const authUrl = new URL("https://github.com/login/oauth/authorize");
      authUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      authUrl.searchParams.set("redirect_uri", `${url.origin}/callback`);
      authUrl.searchParams.set("scope", "repo,user");
      return Response.redirect(authUrl.toString(), 302);
    }

    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      if (!code) {
        return htmlCallback("error", { error: "Missing authorization code" });
      }
      const res = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const data = await res.json();
      if (!data.access_token) {
        return htmlCallback("error", data);
      }
      return htmlCallback("success", {
        token: data.access_token,
        provider: "github",
      });
    }

    return new Response("OK", { status: 200 });
  },
};
