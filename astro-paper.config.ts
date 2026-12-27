import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://sister.works/",
    title: "Lab Sister",
    description:
      "Parallel & Distributed Systems Laboratory (STEI ITB) — technical notes, infra writeups, and lab updates.",
    author: "Lab Sister ITB",
    profile: "https://sister.works/",
    ogImage: "og.png",
    lang: "en",
    timezone: "Asia/Jakarta",
    dir: "ltr",
  },
  posts: {
    perPage: 6,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github", url: "https://gitlab.sister.works/labsister" },
    { name: "mail", url: "mailto:labsister@std.stei.itb.ac.id" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
