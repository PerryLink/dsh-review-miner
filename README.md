# dsh-review-miner

[![npm version](https://img.shields.io/npm/v/dsh-review-miner?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-review-miner)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-review-miner?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-review-miner?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的万级商品评价本地聚类与差评归因插件：自动识别主流电商平台评价表、去刷单与默认好评、基于 Node 原生 `Intl.Segmenter` 做确定性聚类统计与两期对比，省 90% Token 且口径 100% 可复现。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部评价清洗、中文分词、聚类与归因统计均在本机完成，零外联）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（按簇抽样的代表评论与归因汇总会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-review-miner`（Cordis 行 ID `perrylink-review-miner`）面向电商运营、产品经理与客服团队。相比把几万条评论直接塞给大模型导致 Token 爆炸与计数幻觉，本插件在本地先完成编码嗅探、刷单/水评/系统默认好评剔除、确定性分词聚类与差评归因计数，仅输出可复现的聚类指标与代表性原话样例，并支持改版前后或竞品间的两期差评增量对比。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-review-miner
```

2. 确认 profile 中已挂载 `perrylink-review-miner`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-review-miner'
```

### 装完后第一句试试

> 导入 `./reviews/q4-reviews.csv`，过滤掉系统默认好评和重复水评，按物流、质量、尺码、客服聚类统计差评 Top 5，并导出一份可直接给产研看的复盘报告。

卸载请执行 `dsh plugin --profile <name> remove dsh-review-miner`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多平台列头自动嗅探**：兼容淘宝、京东、抖店、拼多多、Amazon 与 App Store 导出的评价 CSV，自动兼容 UTF-8 BOM / GB18030。
- **水评与刷单前置净化**：自动过滤系统默认好评、纯表情符号、极短无意义文本与高重复率水军文案。
- **零 C++ 确定性中文分词聚类**：采用 Node 24 内置 `Intl.Segmenter('zh-CN')` + 领域词典，摆脱 `nodejieba` 编译坑，统计口径 100% 可复现。
- **两期对比与差评归因**：量化各问题维度的差评占比与环比增减，支持产品迭代前后或本店 vs 竞品对比。

## 工作原理

`review_ingest` 清洗原始评价并去重入库；`review_cluster` 执行确定性词项提取与主题聚类；`review_attribution` 按星级/情感统计各维度差评归因与代表原句；`review_export_report` 原子落盘为结构化 Markdown 归因报告。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `review_ingest` | R1（本地写入） | 导入多平台评价表，自动去重、去刷单与默认好评 |
| `review_cluster` | R0（只读） | 基于 `Intl.Segmenter` 对有效评价执行确定性主题聚类与频次统计 |
| `review_attribution` | R0（只读） | 计算差评维度归因占比、典型原句抽样与两期变化对比 |
| `review_export_report` | R1（本地写入） | 导出包含 Top 痛点与改进建议依据的 Markdown 复盘报告 |

## 配置

```yaml
- insert:
    - id: perrylink-review-miner
      name: 'dsh-review-miner'
```

## 安全边界、权限与已知限制

- **纯本地离线**：不抓取电商网站、不登录店铺后台、无反爬封号风险。
- **确定性优先**：聚类计数由本地确定性算法计算，代表样例经 `<= 8 KB` 护栏截断后再交由模型润色。
- **非舆情监控服务**：聚焦存量导出评论的深度分析，不包含实时爬虫。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **为什么不直接把整份评价 CSV 交给大模型分析？**
  万级评论直接入模不仅消耗海量 Token，而且模型对“某问题出现了多少次”极易产生计数幻觉；本地确定性聚类可同时保证省 Token 与 100% 可复现。
- **在 Windows 上需要装 Python 或 C++ 编译工具做中文分词吗？**
  不需要。直接使用 Node 24 原生 `Intl.Segmenter('zh-CN')`。
- **支持英文评价（Amazon / App Store）吗？**
  支持中英文混合评价的清洗、分词与归因统计。

## 生态与互操作

可与 `dsh-data-quality`（评价表字段体检）、`dsh-officegen`（导出正式周报/PPT）及 `dsh-bi-canvas`（生成差评趋势交互看板）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-review-miner`
<!-- /automd:footer -->
