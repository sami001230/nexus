# Multi-architecture closed-source Docker image for NexusLink Server
# Downloads the official SHA-256 verified binary from github.com/sami001230/nexus/releases
FROM debian:bookworm-slim

ARG TARGETARCH
ARG NEXUS_VERSION=latest

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl gzip openssl coreutils \
    && rm -rf /var/lib/apt/lists/*

RUN set -eu; \
    case "${TARGETARCH}" in \
      amd64) ARCH="amd64" ;; \
      arm64) ARCH="arm64" ;; \
      arm)   ARCH="armv7" ;; \
      386)   ARCH="386" ;; \
      *) echo "Unsupported TARGETARCH: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    if [ "${NEXUS_VERSION}" = "latest" ]; then \
      BASE="https://github.com/sami001230/nexus/releases/latest/download"; \
    else \
      BASE="https://github.com/sami001230/nexus/releases/download/${NEXUS_VERSION}"; \
    fi; \
    ASSET="nexuslink-server-linux-${ARCH}.gz"; \
    curl -fsSL "${BASE}/SHA256SUMS.txt" -o /tmp/SHA256SUMS.txt; \
    curl -fsSL "${BASE}/${ASSET}" -o "/tmp/${ASSET}"; \
    EXPECTED="$(awk -v f="${ASSET}" '{ sub(/\r$/, ""); if ($2 == f || $2 == ("*" f)) { print tolower($1); exit } }' /tmp/SHA256SUMS.txt)"; \
    ACTUAL="$(sha256sum "/tmp/${ASSET}" | awk '{print tolower($1)}')"; \
    test -n "${EXPECTED}" && test "${ACTUAL}" = "${EXPECTED}"; \
    gzip -dc "/tmp/${ASSET}" > /usr/local/bin/nexuslink-server; \
    chmod 755 /usr/local/bin/nexuslink-server; \
    rm -f /tmp/SHA256SUMS.txt "/tmp/${ASSET}"

WORKDIR /etc/nexuslink
VOLUME ["/etc/nexuslink"]

ENV PANEL_PORT=8443 \
    PANEL_PATH=/nx-panel \
    ADMIN_USER=admin \
    ADMIN_PASS=""

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh

EXPOSE 8443/tcp 443/tcp 443/udp

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
