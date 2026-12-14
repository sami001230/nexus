# Benchmark Methodology

All latency and jitter metrics published in the README can be independently reproduced on your own server and client using [`run_benchmark.sh`](./run_benchmark.sh).

## Reference Environment
- **Client Link:** 200 Mbps residential fiber (wired Ethernet, no background downloads).
- **Server:** 2 vCPU / 2 GB RAM Ubuntu 24.04 VPS in Frankfurt, Germany (`eu-central`, Linux kernel 6.8 with `fq` + `bbr` enabled by `install.sh`).
- **Probe Count:** 100 consecutive samples at 200 ms intervals (and 30-minute continuous runs for P95/jitter stability).
- **Jitter Definition:** Mean absolute consecutive RTT difference (`mean(|RTT[i] - RTT[i-1]|)`), matching RFC 3550 interarrival jitter semantics.

## How to Reproduce
```bash
# 1. Baseline direct probe
bash benchmarks/run_benchmark.sh 1.1.1.1 100

# 2. Through NexusLink local SOCKS5 proxy (default port 15491)
bash benchmarks/run_benchmark.sh https://speed.cloudflare.com/__down?bytes=1 100 socks5h://127.0.0.1:15491
```

Results are saved to `benchmark_<timestamp>.csv` so you can compare baseline vs. NexusLink and share verifiable numbers in [GitHub Discussions](https://github.com/sami001230/nexus/discussions).
