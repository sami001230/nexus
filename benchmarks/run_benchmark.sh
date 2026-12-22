#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# NexusLink Reproducible Latency, P95 & Jitter Benchmark Script
# Usage:
#   ./benchmarks/run_benchmark.sh <target_host_or_ip> [samples=100] [socks5_proxy]
# Example (direct baseline):
#   ./benchmarks/run_benchmark.sh 1.1.1.1 100
# Example (through local NexusLink SOCKS5 proxy):
#   ./benchmarks/run_benchmark.sh https://speed.cloudflare.com/__down?bytes=1 100 socks5h://127.0.0.1:15491
# ==============================================================================

TARGET="${1:-1.1.1.1}"
SAMPLES="${2:-100}"
PROXY="${3:-}"
OUT_CSV="benchmark_$(date -u +%Y%m%dT%H%M%SZ).csv"

echo "sample,latency_ms" > "$OUT_CSV"

if [[ -n "$PROXY" || "$TARGET" == http://* || "$TARGET" == https://* ]]; then
  URL="$TARGET"
  [[ "$URL" != http://* && "$URL" != https://* ]] && URL="https://${URL}"
  echo "[Benchmark] Running ${SAMPLES} HTTP/TLS probes to ${URL} (proxy=${PROXY:-direct})..."
  for i in $(seq 1 "$SAMPLES"); do
    if [[ -n "$PROXY" ]]; then
      ms=$(curl -o /dev/null -sS -w '%{time_starttransfer}' --max-time 5 --proxy "$PROXY" "$URL" 2>/dev/null || echo "0")
    else
      ms=$(curl -o /dev/null -sS -w '%{time_starttransfer}' --max-time 5 "$URL" 2>/dev/null || echo "0")
    fi
    ms_val=$(awk -v t="$ms" 'BEGIN { printf "%.2f", t * 1000 }')
    echo "${i},${ms_val}" >> "$OUT_CSV"
  done
else
  echo "[Benchmark] Running ${SAMPLES} ICMP probes to ${TARGET}..."
  ping -c "$SAMPLES" -i 0.2 "$TARGET" | awk -F'time=' '/time=/{split($2,a," "); n++; printf "%d,%.2f\n", n, a[1]}' >> "$OUT_CSV" || true
fi

python3 - "$OUT_CSV" <<'PYEOF'
import csv, sys

path = sys.argv[1]
vals = []
with open(path, "r", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        v = float(row["latency_ms"])
        if v > 0:
            vals.append(v)

if not vals:
    print("No valid samples collected.")
    sys.exit(1)

vals_sorted = sorted(vals)
n = len(vals)
avg = sum(vals) / n
p50 = vals_sorted[int(0.50 * (n - 1))]
p95 = vals_sorted[int(0.95 * (n - 1))]
jitter = sum(abs(vals[i] - vals[i - 1]) for i in range(1, n)) / max(1, n - 1)
print(f"Samples : {n}")
print(f"Avg RTT : {avg:.2f} ms")
print(f"P50 RTT : {p50:.2f} ms")
print(f"P95 RTT : {p95:.2f} ms")
print(f"Jitter  : {jitter:.2f} ms (mean consecutive |delta|)")
print(f"CSV Log : {path}")
PYEOF
