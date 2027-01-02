# dsh-review-miner

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Deterministic 10k-scale e-commerce & app review clustering, shill/noise filtering, and period-over-period negative-review attribution plugin for DeepSeek Harness — powered by native Node 24 `Intl.Segmenter` with zero C++ dependencies.**

> Compatibility: DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps · See [Market Detail (EN)](docs/MARKET-en.md) / [市场详情（中文）](docs/MARKET-zh.md)

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-review-miner
```

2. Verify `perrylink-review-miner` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-review-miner'
```

Try in chat: `Ingest ./reviews/q4-reviews.csv, filter default praise and duplicate shill reviews, cluster top 5 negative issues across logistics, quality, sizing, and support, and export a review report.`

## Core Capabilities

- **Multi-platform header sniffing**: Supports exported CSVs from Taobao, JD, Douyin, Pinduoduo, Amazon, and App Store with UTF-8 BOM / GB18030 detection.
- **Noise & shill filtering**: Removes system-default positive reviews, emoji-only rows, ultra-short noise, and repetitive shill patterns.
- **Zero-C++ deterministic segmentation**: Uses Node 24 native `Intl.Segmenter('zh-CN')` plus domain dictionaries for 100% reproducible cluster counts.
- **Period-over-period attribution**: Quantifies negative-review share and period deltas across issue dimensions for release or competitor comparisons.

## Commands & Tools

Registers four core tools with no standalone Web UI:

| Tool | Risk / Access | Purpose |
| --- | --- | --- |
| `review_ingest` | R1 (local write) | Ingest multi-platform review CSVs with deduplication and shill/default-praise filtering |
| `review_cluster` | R0 (read-only) | Run deterministic topic clustering and frequency counts via `Intl.Segmenter` |
| `review_attribution` | R0 (read-only) | Compute negative-review dimension share, representative quotes, and period-over-period deltas |
| `review_export_report` | R1 (local write) | Export a structured Markdown post-mortem report |

## Configuration

No extra config keys are required; `cordis.patch.yml` mounts the plugin automatically (Cordis ID: `perrylink-review-miner`):

```yaml
- insert:
    - id: perrylink-review-miner
      name: 'dsh-review-miner'
```

## Security Boundaries & Limitations

- **Two-axis privacy boundary**: All cleaning, segmentation, clustering, and counting run locally offline (`Plugin Local-Only`); representative quotes (capped at `<= 8 KB`) and aggregated metrics enter the host LLM context (`Egress: Unknown (Host-Managed)`).
- **No scraping or live monitoring**: Operates strictly on locally exported review files without scraping storefronts or logging into merchant accounts.
- **Ecosystem**: Pairs cleanly with `dsh-data-quality`, `dsh-officegen`, and `dsh-bi-canvas`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).
