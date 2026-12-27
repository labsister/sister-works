---
author: Lab Sister ITB
pubDatetime: 2026-12-27T18:55:00Z
title: Inside the Lab Sister Cluster
featured: false
draft: true
tags:
  - infra
  - systems
description: A high-level tour of Lab Sister's seven-node bare-metal Linux cluster, how services are organized, and how we deploy without exposing ports.
---

Lab Sister runs its own seven-node bare-metal Linux cluster inside the lab. Rather than treating every practicum service as a one-off box under someone's desk, we manage the cluster as a single infrastructure project with clear node roles, declarative configuration, and centralized observability.

## Why bare-metal?

Our courses cover operating systems, networking, and distributed systems — running our own hardware gives assistants direct experience with Linux administration, container orchestration, storage, and failure recovery that managed cloud consoles abstract away.

## Node roles

The cluster splits responsibilities across seven active Linux machines:

```
         [ Cloudflare Tunnel ]
                   |
       +-----------+-----------+
       |                       |
   [ Public ]            [ Internal ]
   k3s Services          Git, CI/CD, DB,
   (sister.works)        Logs, Relays
```

- **Git & CI host:** Runs our internal Git server and automation services.
- **Database host:** Runs shared PostgreSQL storage with scheduled backups.
- **Observability host:** Collects metrics, logs, and dashboards via Prometheus, Loki, and Grafana, with host agents (`alloy`) reporting from every node.
- **Kubernetes control plane:** Runs single-node `k3s` for lightweight web workloads like this site.
- **CI runners & display relays:** Two dedicated runner hosts handle CI jobs and also double as low-latency screen-mirroring relays for the lab.
- **Compute / sandbox node:** General-purpose Linux workstation used for testing, builds, and practicum tooling.

## Infrastructure as Code

Machine provisioning and service configuration are tracked with **Terraform** and **Ansible** in our internal cluster repository. Keeping packages, authorized keys, monitoring configs, and systemd units under version control lets us catch drift early and upgrade nodes systematically with pre-upgrade backups.

## Deploying publicly without opening ports

The cluster sits on a private lab network with no inbound ports forwarded from the internet. Instead:

1. Public web services (like `sister.works`) are exposed through **Cloudflare Tunnel** — outbound-only connections from inside the cluster.
2. Container images are built in GitHub Actions and pushed to GHCR.
3. Because the Kubernetes API stays LAN-only, a lightweight **pull-based systemd timer** on the control plane periodically checks for a newer image digest and rolls the deployment forward automatically.

This keeps CI decoupled from private network credentials and avoids poking holes in campus firewalls.

## Keeping internal and public separate

One rule we enforce strictly:

- **Public GitHub (`labsister`)** hosts public sites, course materials, and archives.
- **Internal infrastructure** (private Git, CI runners, database, observability, and display relays) stays strictly on the lab LAN.

If you are a Lab Sister assistant looking for operational runbooks, exact host addresses, or access setup, check the internal cluster repository rather than this blog.
