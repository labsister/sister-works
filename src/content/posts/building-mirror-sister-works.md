---
author: Darrel Adinarya Sunanda
pubDatetime: 2026-12-27T18:56:00Z
title: Building mirror.sister.works for Lab Screen Sharing
featured: false
draft: true
tags:
  - infra
  - tooling
description: How Lab Sister broadcasts a presenter's screen and audio across six wired Linux hosts using a Sunshine/Moonlight double relay and a LAN-only web controller.
---

During practicums and lab briefings, we need a presenter's screen on six Linux stations around the room without running HDMI splitters across benches. We built **`mirror.sister.works`** to handle that over the lab LAN with **Sunshine** and **Moonlight**.

![Double-relay Sunshine and Moonlight display mirroring topology](/images/mirror-double-relay.svg)

## Why two relays

Streaming straight from a laptop to six targets eats upload bandwidth and Wi-Fi airtime. Splitting the fan-out across our two wired runner hosts cuts the presenter's encoding work down to two streams:

- **Relay A** receives stream 1 and forwards it over wired Ethernet to three lab hosts (including the host running Relay B).
- **Relay B** receives stream 2 and forwards it over wired Ethernet to the other three lab hosts.

Both relays run as persistent systemd services (`sunshine-relay`) so they come back cleanly after reboots. Audio is routed to Sunshine's virtual stereo sink automatically when a presenter starts mirroring.

## Locking down Sunshine defaults

Sunshine and Moonlight assume remote gaming, where full input control is the point. For a shared lab, we changed three defaults:

- **View-only mirroring:** Keyboard, mouse, and controller input are disabled on the presenter and both relay configs. Nobody watching a lab display can type on or move the cursor on the presenter's laptop.
- **Localhost-only web UI:** Sunshine's own admin interface listens only on localhost, not on the lab LAN.
- **LAN-only controller with caller-IP lock:** `mirror.sister.works` is reachable only from lab subnets (not the public internet). Actions are locked to the caller's own IP so another machine cannot start a screen share on your behalf, and taking over an active session or stopping all displays requires confirmation.

## Using it in the lab

1. Connect to the lab network and open `mirror.sister.works`.
2. On your first run, pair your laptop's Sunshine host with the relays (the UI blocks accidental re-pairing if you are already paired).
3. Start mirroring to all six displays or target a single host.
4. The status panel shows the active presenter hostname and flags disconnects if a laptop briefly drops Wi-Fi.
5. Stop the session from the controller when you finish.

Exact host addresses, SSH setup, and CLI usage live in the internal cluster repository.
