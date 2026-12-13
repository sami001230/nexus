# Security Policy

## Supported Versions

Only the latest release receives security updates and binary patches.

| Version | Supported |
| :--- | :---: |
| `v1.0.3` (Latest) | :white_check_mark: |
| `v1.0.2` | :x: |
| `< v1.0.2` | :x: |

## Binary Integrity & Supply-Chain Verification

Because NexusLink is distributed as **pre-compiled closed-source binaries**, every release publishes a `SHA256SUMS.txt` manifest and direct **VirusTotal** lookup links for each artifact.

1. **Automated installer verification:** `install.sh` downloads `SHA256SUMS.txt` from the matching GitHub Release and verifies `sha256sum` **before** decompressing or installing the binary. Installation aborts immediately if the checksum is missing or does not match.
2. **Manual verification (Linux / macOS):**
   ```bash
   sha256sum -c SHA256SUMS.txt --ignore-missing
   ```
3. **Manual verification (Windows PowerShell):**
   ```powershell
   Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
   ```
4. **VirusTotal verification:** Every release page includes direct `https://www.virustotal.com/gui/file/<SHA256>` links for all published server and client binaries.

## Server Hardening Defaults

The official `install.sh` script applies the following security controls automatically:

- **Privilege isolation:** The `nexuslink.service` systemd unit runs with `NoNewPrivileges=true`, `PrivateTmp=true`, and `ProtectHome=true`.
- **Credential secrecy:** Config files under `/etc/nexuslink/` are created with `umask 077` (`chmod 600`), with randomly generated admin passwords and secret panel paths (`/nx-<random>`).
- **Firewall hygiene:** When `--domain <your-domain>` is provided, Caddy terminates automatic HTTPS on `:443` and proxies to `127.0.0.1:<panel-port>`, while `install.sh` **closes the external panel port** in UFW / firewalld / iptables so the panel is never exposed directly over raw IP.
- **No silent remote execution:** `install.sh` only fetches signed GitHub Release assets from `sami001230/nexus` and official Caddy / `cloudflared` releases when requested.

## Reporting a Vulnerability

If you discover a security vulnerability in NexusLink binaries, the web panel, or `install.sh`, please report it responsibly:

- Open a **Private Security Advisory** on GitHub (`Security` → `Report a vulnerability`), or
- Contact the maintainer directly via GitHub (`@sami001230`).

Please include reproduction steps, affected version, and platform. Do **not** disclose active vulnerabilities publicly before a patched release is available.
