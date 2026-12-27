---
title: Inside the Lab Sister Cluster
author: Darrel Adinarya Sunanda
pubDatetime: 2026-12-27T18:55:00Z
modDatetime: ''
featured: false
draft: false
tags:
  - infra
  - systems
description: How Lab Sister runs seven bare-metal Linux hosts with Terraform, Ansible, Grafana Alloy, nightly backups, and Cloudflare Tunnel.
---

Lab Sister runs seven bare-metal Linux machines on a private campus subnet. Instead of maintaining standalone boxes by hand, we manage them as one repository with Terraform for state and provisioning, Ansible for host configuration, and Grafana for observability.

![Lab Sister seven-node cluster architecture](/images/sister-cluster-architecture.svg)

## Node layout

Each active Linux host has a focused role:

- **Git and CI host:** Runs our internal Git server, container registry, and Terraform HTTP state backend.
- **Database host:** Runs shared PostgreSQL 18, restricted to the lab subnet with `scram-sha-256` authentication. Also acts as the lab Wi-Fi hotspot and multi-WAN gateway.
- **Observability host:** Runs Prometheus, Loki, and Grafana via Docker Compose with 30-day retention and active alerting rules. It also stores replicated nightly backups from the Git and database hosts.
- **Kubernetes control plane:** Single-node `k3s` server running Traefik, `local-path` storage, and lightweight public web services like `sister.works`.
- **CI runners and display relays (two nodes):** Privileged Docker-in-Docker runners for internal CI jobs. Both also run persistent Sunshine relays for lab screen sharing.
- **Staging & sandbox node:** Bare-metal Linux machine for staging, student research workshops, builds, and testing.

## Provisioning and configuration

Terraform holds dynamic host inventory, Kubernetes scraper RBAC, and registry tokens, with remote state locked on the internal Git server. When a playbook or template hash changes, Terraform triggers the matching Ansible playbook.

All seven Linux hosts report metrics and journal logs via **Grafana Alloy**. Prometheus also scrapes Kubernetes cAdvisor metrics from the control plane.

## Backups

Nightly cron jobs back up both the internal Git server and PostgreSQL 18 locally (7-day retention) and mirror those archives over the lab LAN to the observability host.

## Exposing public services safely

The lab network allows no inbound ports from the internet. Public and authenticated remote access go through outbound-only **Cloudflare Tunnel** connections:

1. `sister.works` is served publicly from `k3s` behind `nginx:alpine`.
2. GitHub Actions builds the static image and pushes it to GHCR.
3. Because the `k3s` API stays LAN-only, a systemd timer on the control plane checks for a newer image digest and rolls the deployment forward automatically.

Internal admin tools and SSH access sit behind Cloudflare Zero Trust Access rather than open campus firewall ports.

## Public vs. internal boundary

- **GitHub (`labsister`):** Public site, course materials, and archived practicum repositories.
- **Lab LAN:** Private Git, CI runners, PostgreSQL, observability, and display mirroring.

If you are a Lab Sister assistant looking for host addresses, SSH access, or runbooks, use the internal cluster repository.
