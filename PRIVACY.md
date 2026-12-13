# Privacy Policy

NexusLink is a **self-hosted** networking and low-latency tunnel suite. You own and control your server, your keys, and your traffic.

## What NexusLink Does NOT Collect

- **Zero Telemetry & Zero Analytics:** Neither the server binary nor the Windows/Android clients send usage analytics, crash telemetry, IP addresses, or device identifiers to any central NexusLink server.
- **Zero Traffic Logging by Default:** The server routes your encrypted sessions without storing browsing history, DNS query logs, or payload contents on disk.
- **Zero Third-Party Accounts:** No registration, email, or cloud account is required to run NexusLink.

## Network Connections Made by NexusLink

For full transparency, here are the only external network requests NexusLink makes outside of your own configured tunnel endpoints:

| Component | Destination | Purpose |
| :--- | :--- | :--- |
| `install.sh` / `nexus update` | `api.github.com`, `github.com/sami001230/nexus` | Check latest version, fetch `SHA256SUMS.txt` and release binaries |
| `install.sh` | `api.ipify.org` / `ifconfig.me` | Detect server public IPv4 solely to print your Panel URL at the end of installation |
| `install.sh` (optional) | `caddyserver.com`, `github.com/cloudflare/cloudflared` | Download Caddy or `cloudflared` only when HTTPS reverse proxy or Zero Trust is configured |
| Client Apps | User-configured server / DNS endpoints only | Establish your encrypted tunnel and resolve DNS queries |

## Local Data Storage

- **Server:** Configuration and TLS certificates are stored exclusively on your VPS under `/etc/nexuslink/` (`chmod 600`).
- **Clients (Windows / Android):** Profiles, preferences, and local latency caches are stored locally on your device and can be deleted at any time by uninstalling the app or clearing app data.
