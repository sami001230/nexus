# NexusLink — World-Class Anti-DPI Core, Zero-Trust Tunnel & Cross-Platform Client

**NexusLink** is a censorship-resistant, multi-transport VPN core (`go-core`), automated server & Web Control Panel (`install.sh` + `web-panel`), and cross-platform Flutter client (`Windows`, `Android`, `Linux`, `macOS`, `iOS`) engineered for extreme Deep Packet Inspection (DPI), stateful TCP reassembly, active probing, and national blackout environments.

---

## Quick One-Line Server Install (Auto-Updating + Auto-Caddy)

Run as `root` on any Ubuntu / Debian / CentOS / AlmaLinux / Rocky Linux server. The installer **always checks and installs the latest release from GitHub**, automatically installs and configures **Caddy** (automatic HTTPS + active-probe decoy site), applies **BBR / low-latency kernel tuning**, opens firewall ports, and only asks for security credentials:

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh)
```

### Non-Interactive / Zero-Trust Flags
```bash
bash <(curl -fsSL https://raw.githubusercontent.com/sami001230/nexus/main/install.sh) \
  --non-interactive \
  --panel-port 8443 \
  --panel-path /my-secret-panel \
  --admin-user admin \
  --admin-pass 'YourStrongPassword' \
  --domain vpn.example.com \
  --cf-token '<optional-cloudflare-zero-trust-tunnel-token>'
```

---

## Core Transport & Anti-DPI Suite

| Transport / Layer | Description & DPI Survivability |
| :--- | :--- |
| **SSH + Cloudflare Zero Trust (`ssh-cf://`)** | Pure-Go SSH tunnel supporting **Password**, **Private Key (Ed25519/RSA/ECDSA + Passphrase)**, and **Key + Password MFA**, wrapped inside **uTLS Chrome 134+ WebSocket** over Cloudflare Zero Trust (`cloudflared access ssh` compatible, supports Clean CF Edge IPs & `CF-Access-Client-Id/Secret`). |
| **Direct SSH (`ssh://`)** | Multiplexed low-latency SSH tunnel with `Password`, `KeyboardInteractive`, `PublicKey`, auto-keepalive, and automatic reconnect. |
| **ShiroKhorshid (`shirokhorshid://`)** | In-process Psiphon core with enforced **Conduit (`INPROXY-WEBRTC-*`) + CDN Fronting (`FRONTED-MEEK-CDN-*`)** protocol locking (protected against server tactics overrides), IPv4-safe routing, and 0-jump Akamai/Fastly edge scanner. |
| **Zeron DNS (`zeron://`)** | National-intranet survival DNS tunnel with 3-stage E2E Iran CIDR resolver scanner and AIMD pacing. |
| **Gaming Low-Jitter DNS (`doh://`, `emergencydns://`)** | Non-Zeron DNS transports upgraded with **RFC 3550 EWMA Jitter Tracking** and **Sticky Hysteresis Resolver Pinning** (`Score = SRTT + 3 * Jitter`), eliminating mid-game ping spikes. |
| **XHTTP / VLESS Reality / StealthTCP / WSS / H2-MASQUE** | Dual-core routing (NexusLink Native Go Core + embedded Xray-core) with Chrome 134+ JA4 parity, `X25519MLKEM768` PQ key-share + automatic 2nd-segment drop fallback, and **ML Classifier Shield** (packet-length histogram flattening + zero plaintext signatures). |

---

## Universal URI Formats

- `ssh://user:pass@host:22#DirectSSH`
- `ssh://user@host:22?key=<base64_pem>&passphrase=...#KeySSH`
- `ssh-cf://user:pass@ssh.example.com:443?clean_ip=104.16.x.x&cf_id=...&cf_secret=...#CloudflareZeroTrustSSH`
- `shirokhorshid://auto` | `shirokhorshid://edge?proto=conduit` | `shirokhorshid://edge?proto=cdn_fronting&ips=23.48.23.186`
- `nexus://`, `zeron://`, `vless://`, `vmess://`, `trojan://`, `ss://`, `hysteria2://`, `tuic://`, `wg://`

---

## Flutter Client (Hallmark Obsidian Telemetry UI)
- Unified **Protocol Config Studio** (`Visual Config` + `URI & Raw JSON` segmented switcher) with full visual editors for **SSH (Password / Key / Key+Password / Cloudflare Zero Trust)**, **Zeron DNS**, and **Remote Subscriptions**.
- Cross-platform production builds for **Windows (x64/ARM64)** and **Android (arm64-v8a/armeabi-v7a/x86_64)**, plus Linux/macOS support.

---

## Building from Source

```bash
# Go Core (Client & Linux Server)
cd go-core
go test -mod=vendor ./...
go build -mod=vendor -ldflags="-s -w" -o nexuslink-client ./cmd/client
GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -mod=vendor -ldflags="-s -w" -o nexuslink-server-linux-amd64 ./cmd/server

# Flutter Desktop / Android Client
flutter pub get
flutter build windows --release
```
