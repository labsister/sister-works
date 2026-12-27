---
author: Lab Sister ITB
pubDatetime: 2026-12-27T18:56:00Z
title: Building mirror.sister.works for Lab Screen Sharing
featured: false
draft: true
tags:
  - infra
  - tooling
description: How we built a LAN-only Sunshine/Moonlight double-relay system to mirror a presenter's screen across six lab displays simultaneously.
---

During practicums and lab briefings, presenters need everyone in the room to see the same screen without dragging HDMI splitters across tables. Instead of fighting flaky hardware or heavy conference tools, we built **`mirror.sister.works`** — a LAN-only controller for broadcasting a presenter's desktop to six Linux displays at once using **Sunshine** and **Moonlight**.

## Why a double relay?

Streaming straight from a single laptop to six displays wastes upload bandwidth and Wi-Fi airtime. Splitting the fan-out across two wired relay hosts keeps the presenter's machine encoding just two streams:

```
         [ Presenter Laptop ]
                   |
       +-----------+-----------+
       |                       |
  [ Relay A ]             [ Relay B ]
       |                       |
  +----+----+             +----+----+
  |    |    |             |    |    |
  D1   D2   D3            D4   D5   D6
```

Each relay receives one stream from the presenter and fans it out over wired Ethernet to three lab displays. Both relays run persistently as systemd services, so they stay ready even after reboots.

## Security & hardening

Because Sunshine and Moonlight are designed for remote gaming, their defaults are far too permissive for a shared university lab. We locked down three things right away:

- **View-only input:** Keyboard, mouse, and controller input are disabled on the presenter and relay Sunshine configs. Nobody watching a lab display can type on or steer the presenter's laptop.
- **Local-only Sunshine web UI:** The Sunshine admin interface only listens on localhost so random machines on the LAN cannot browse to it.
- **LAN-only controller with caller-IP lock:** `mirror.sister.works` is reachable only from lab subnets (not over the public internet). Actions are locked to the caller's own IP address so nobody else can start a screen share on your behalf, and taking over an active mirror or stopping all displays requires an explicit confirmation prompt.

## Using it during a session

For assistants on the lab network:

1. Open `mirror.sister.works` in your browser on the lab LAN.
2. If it is your first time presenting, pair your laptop's Sunshine host with the relays (the UI guards against re-pairing if you are already paired).
3. Start mirroring to all six displays or pick a single target display.
4. The status view shows which hostname is currently presenting and detects disconnects if a laptop briefly drops off Wi-Fi.
5. When you are done, stop the session from the controller so the displays return cleanly.

Internal IP addresses, SSH setup, and CLI flags for the underlying helper script are kept inside the internal cluster repository for assistants.
