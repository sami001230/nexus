# Changelog

All notable changes to **NexusLink** are documented in this file.

---

## [v1.0.0] — 2026-12-02 (Initial Public Closed-Source Release)

### Core & Server
- **Unified v1.0.0 Versioning**: Standardized version stamps across server, client CLI, Flutter desktop/mobile apps, logs, and embedded Web Panel.
- **Web Panel Default Control Plane**: Embedded native Go Web Control Panel with configurable listen port, custom URL base path (`panel_path`), admin credentials, and Let's Encrypt TLS/HTTPS.
- **One-Line Server Installer (`install.sh`) & `nexus` CLI**:
  - Automated Linux (`amd64`) deployment with SHA-256 checksum verification and `systemd` service (`nexuslink.service`).
  - Interactive Web Panel setup wizard for **Port**, **URL Path**, **Domain**, **Real SSL Certificate (Let's Encrypt)**, and **live health verification**.
  - Global `nexus` management command (`/usr/local/bin/nexus`) for status, start/stop/restart, live logs, SSL renewal, panel reconfiguration, and updates.
- **High-Throughput Pacing & Security Hardening**:
  - Packet pacing enabled by default for smoother upload/download throughput and lower jitter.
  - High-entropy subscription identifiers (`/sub/<sub_id>`) and filtered share links (only active/enabled inbounds exposed).
  - Accurate `DNS Tunnel Domain` reporting in server `-link` output when Zeron is active.

### Client Applications (Windows & Android)
- **Dashboard & Trust UX**:
  - Accurate protection shield status (`Shield Ready` when disconnected, `Shield Active` when connected/protecting).
  - Localized connection stages, non-duplicated error banners, clean RTL alignment, and custom NexusLink shield branding.
- **Profiles & Subscriptions**:
  - Atomic subscription updates (existing profiles are preserved if fetch fails; `lastSubscriptionUrl` saved).
  - Delete-all profiles, smart clipboard importer (single URI, base64 subscription, subscription URL, multi-line URIs), and accurate protocol badges.
- **Android & Windows Builds**:
  - Signed Release APK (`arm64-v8a`, `armeabi-v7a`, `x86_64`) with R8 optimization and 32-bit ARM `relay_linux.go` splice fix.
  - Portable Windows x64 Release bundle (`nexuslink.exe` + `nexuslink-client.exe`) and standalone CLI (`nexus status` offline formatting fixed).
- **Scanners & Mesh**:
  - Live `MeshGamingTab` peer/invite updates, Zeron `NS Domain / Host IP` override fix, safe GAS script key encoding, and deduplicated scanner fallback.
