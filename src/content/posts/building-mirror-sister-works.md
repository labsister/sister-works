---
title: Building mirror.sister.works for Lab Screen Sharing
author: Darrel Adinarya Sunanda
pubDatetime: 2026-12-27T18:56:00Z
featured: false
draft: false
tags:
  - infra
  - tooling
lang: en
description: How Lab Sister broadcasts a presenter's screen and audio across seven wired Linux hosts using a chained Sunshine/Moonlight relay and a LAN-only web controller.
---

When we are working together in the lab (or running the occasional briefing), we sometimes want one screen mirrored across the seven Linux stations around the room without running HDMI splitters across benches. We built **`mirror.sister.works`** to handle that over the lab LAN with **Sunshine** and **Moonlight**.

![Chained Sunshine and Moonlight relay topology across seven Linux displays](/images/mirror-double-relay.svg)

## Why a chained relay

Streaming straight from a laptop to seven targets eats upload bandwidth and Wi-Fi airtime. Instead, the presenter laptop encodes **one** `1080p60` stream (`12 Mbps`) to **Relay A**, and two wired runner hosts fan it out:

- **Relay A** displays the stream on its own screen (display 1) and relays `6 Mbps` each over wired Ethernet to two other hosts plus **Relay B**.
- **Relay B** displays that stream on its own screen (display 4) and relays `6 Mbps` each over wired Ethernet to the remaining three hosts.

That gives seven Linux displays from a single upstream encode. Both relays run as persistent systemd services (`sunshine-relay`) so they come back cleanly after reboots. Audio is routed to Sunshine's virtual stereo sink (`sink-sunshine-stereo`) automatically when mirroring starts and restored to the local sink when it stops.

## Locking down Sunshine defaults

Sunshine and Moonlight assume remote gaming, where full input control is the point. For a shared lab, we changed three defaults:

- **View-only mirroring:** Keyboard, mouse, and controller input are disabled on the presenter and both relay configs. Nobody watching a lab display can type on or move the cursor on the presenter's laptop.
- **Localhost-only web UI:** Sunshine's own admin interface listens only on localhost, not on the lab LAN.
- **LAN-only controller with caller-IP lock:** `mirror.sister.works` is reachable only from lab subnets (not the public internet). Actions are locked to the caller's own IP so another machine cannot start a screen share on your behalf, and taking over an active session or stopping all displays requires confirmation.

## Using it in the lab

![mirror.sister.works controller UI showing all seven displays active](/images/mirror-web-ui.png)

*Controller UI with placeholder hostnames and documentation IPs (`192.0.2.0/24`).*

1. Connect to the lab network and open `mirror.sister.works`.
2. On your first run, pair your laptop's Sunshine host with the relays (the UI blocks accidental re-pairing if you are already paired).
3. Start mirroring to all seven displays or target a single host.
4. The status panel shows the active presenter hostname and flags disconnects if a laptop briefly drops Wi-Fi.
5. Stop the session from the controller when you finish.
