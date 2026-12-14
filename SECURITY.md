# Security Policy

## Supported Versions

Only the latest release receives security updates and binary patches.

| Version | Supported |
| :--- | :---: |
| `v1.0.6` (Latest) | :white_check_mark: |
| `v1.0.5` | :x: |
| `< v1.0.5` | :x: |

## Binary Integrity & Supply-Chain Verification

Because NexusLink is distributed as **pre-compiled closed-source binaries**, every release publishes a signed GitHub Release containing `SHA256SUMS.txt` and `core-manifest.json` with SHA-256 digests for every server and client artifact.

1. **Automated installer verification (`install.sh` & `Dockerfile`):** Both `install.sh` and the official `Dockerfile` download `SHA256SUMS.txt` from the matching GitHub Release and verify `sha256sum` **before** decompressing or installing any binary. Installation aborts immediately if the checksum is missing or mismatched.
2. **Automated Core-Only OTA verification:** The desktop client's **Update Core Only** flow verifies the downloaded core archive against `core-manifest.json` (`SHA-256`) before extracting or swapping the binary, and re-verifies the installed binary hash on startup.
3. **Manual verification (Linux / macOS):**
   ```bash
   sha256sum -c SHA256SUMS.txt --ignore-missing
   ```
4. **Manual verification (Windows PowerShell):**
   ```powershell
   Get-FileHash .\nexuslink-windows-x64.zip -Algorithm SHA256
   ```
5. **Independent Malware Scanning:** You can upload any downloaded archive directly to [VirusTotal](https://www.virustotal.com/gui/home/upload) and compare the resulting SHA-256 against `SHA256SUMS.txt`.

## Server Hardening Defaults

The official `install.sh` script applies the following security controls automatically:

- **Privilege isolation:** The `nexuslink.service` systemd unit runs with `NoNewPrivileges=true`, `PrivateTmp=true`, and `ProtectHome=true`.
- **Credential secrecy:** Config files under `/etc/nexuslink/` are created with `umask 077` (`chmod 600`), with randomly generated admin passwords and secret panel paths (`/nx-<random>`).
- **Loopback bind & firewall lockdown:** When `--domain <your-domain>` is provided, the panel binds strictly to `127.0.0.1:<panel-port>`, Caddy terminates automatic HTTPS on `:443`, and `install.sh` **closes the external panel port** in UFW / firewalld / iptables. If Caddy fails to install, self-signed TLS is automatically enabled so the panel is never exposed over plaintext HTTP.
- **Verified third-party tools:** Optional `caddy` and `cloudflared` binaries are downloaded from their official GitHub releases with SHA-256 verification and ELF header validation, and cleanly removed by `nexus uninstall`.

## Reporting a Vulnerability

If you discover a security vulnerability in NexusLink binaries, the web panel, or `install.sh`, please report it responsibly:

- Open a **Private Security Advisory** on GitHub (`Security` → `Report a vulnerability`), or
- Contact the maintainer directly via GitHub (`@sami001230`).

Please include reproduction steps, affected version, and platform. Do **not** disclose active vulnerabilities publicly before a patched release is available.
