# Review Miner (dsh-review-miner)

Deterministic 10k-scale e-commerce and app review clustering, shill/noise filtering, and period-over-period negative-review attribution plugin for DeepSeek Harness. All cleaning, segmentation, clustering, and counting run locally before sending compact summaries to the model.

## Key Capabilities

- **Multi-platform header sniffing**: Handles exported CSVs from Taobao, JD, Douyin, Pinduoduo, Amazon, and App Store with UTF-8 BOM / GB18030 support.
- **Noise & shill filtering**: Strips system-default positive reviews, emoji-only lines, ultra-short noise, and high-duplication shill text.
- **Zero-C++ deterministic segmentation**: Uses Node 24 native `Intl.Segmenter('zh-CN')` with domain dictionaries for 100% reproducible cluster counts.
- **Period-over-period attribution**: Measures negative-review share shifts across issue dimensions, caps representative samples at `<= 8 KB`, and exports structured Markdown reports.

## Privacy & Boundaries

- **Local-only processing**: Runs offline on exported files without scraping marketplaces or logging into merchant consoles.
- **Host-managed egress**: Only sampled representative quotes and aggregated metrics enter the host LLM context.
