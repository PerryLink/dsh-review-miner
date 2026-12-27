# dsh-review-miner

[简体中文](README.md) | English

> Customer review & Voice-of-Customer (VoC) clustering, root-cause attribution, and action report generator (`perrylink-review-miner`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-only text ingestion and analytics; zero external API calls
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-review-miner` turns thousands of raw e-commerce or app reviews into structured product insights. It deduplicates spam/incentivized reviews, clusters recurring pain points and praise themes, attributes negative-review spikes to specific SKUs or batches, and exports prioritized action reports.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-review-miner
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-review-miner:
    dataDir: ~/.dsh/review-miner
```

**First prompt to try**:

> Ingest these 1,200 product reviews, cluster the top 5 defect themes by SKU variant, attribute which batch drove last month's rating drop, and export a VoC report.

## Core Capabilities

- **Review Normalization & Noise Filtering**: Cleans HTML, strips boilerplate defaults, and flags likely template spam (`review_ingest`).
- **Aspect & Sentiment Clustering**: Groups feedback across quality, logistics, sizing, packaging, and customer service (`review_cluster`).
- **Root-Cause Attribution**: Correlates negative spikes with SKU variants, date ranges, or fulfillment warehouses (`review_attribution`).
- **Decision-Ready VoC Export**: Generates Markdown/JSON executive summaries with verbatim supporting quotes (`review_export_report`).

## How It Works

1. Import CSV/JSON review exports via `review_ingest`.
2. Group feedback into structured themes with `review_cluster`.
3. Pinpoint drivers of rating drops using `review_attribution` and publish the findings via `review_export_report`.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `review_ingest` | Load, normalize, and deduplicate raw customer reviews | Writes local review store |
| `review_cluster` | Cluster reviews by aspect, sentiment polarity, and recurring defect tags | Read-only |
| `review_attribution` | Attribute negative sentiment shifts to specific SKUs, variants, or time windows | Read-only |
| `review_export_report` | Export a structured VoC summary with representative quotes and priorities | Writes output report |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dataDir` | `string` | `~/.dsh/review-miner` | Directory for cached review datasets and reports |

## Security & Privacy Boundaries

- **Local Processing**: Review exports and customer identifiers remain strictly local.
- **PII Hygiene**: Strips phone numbers and user handles before generating shareable VoC reports.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does it work on both Chinese and English customer reviews?**
Yes. Tokenization and sentiment lexicons support bilingual Chinese/English e-commerce and SaaS feedback.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs naturally with `dsh-ecom-recon`, `dsh-sku-prep`, and `dsh-bi-canvas`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
