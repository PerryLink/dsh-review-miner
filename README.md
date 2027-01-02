# dsh-review-miner

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的万级商品评价本地聚类与差评归因插件：自动识别主流电商平台评价表、剔除刷单与默认好评、基于 Node 24 原生 `Intl.Segmenter` 做确定性聚类统计与两期差评对比，省 Token 且口径 100% 可复现。**

> 兼容性：DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生依赖 · 详见 [市场详情（中文）](docs/MARKET-zh.md) / [Market Detail (EN)](docs/MARKET-en.md)

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-review-miner
```

2. 确认 profile 中已挂载 `perrylink-review-miner`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-review-miner'
```

装完后可直接试一句：`导入 ./reviews/q4-reviews.csv，过滤系统默认好评和重复水评，按物流、质量、尺码、客服聚类统计差评 Top 5，并导出一份复盘报告。`

## 核心能力

- **多平台列头自动嗅探**：兼容淘宝、京东、抖店、拼多多、Amazon 与 App Store 导出的评价 CSV，自动兼容 UTF-8 BOM / GB18030。
- **水评与刷单前置净化**：自动过滤系统默认好评、纯表情符号、极短无意义文本与高重复率水军文案。
- **零 C++ 确定性中文分词聚类**：采用 Node 24 内置 `Intl.Segmenter('zh-CN')` + 领域词典，摆脱原生编译依赖，统计口径 100% 可复现。
- **两期对比与差评归因**：量化各问题维度的差评占比与环比增减，支持产品迭代前后或本店 vs 竞品对比。

## 命令与工具

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `review_ingest` | R1（本地写入） | 导入多平台评价表，自动去重、去刷单与默认好评 |
| `review_cluster` | R0（只读） | 基于 `Intl.Segmenter` 对有效评价执行确定性主题聚类与频次统计 |
| `review_attribution` | R0（只读） | 计算差评维度归因占比、典型原句抽样与两期变化对比 |
| `review_export_report` | R1（本地写入） | 导出包含 Top 痛点与改进建议依据的 Markdown 复盘报告 |

## 配置

零额外配置键，安装后通过 `cordis.patch.yml` 自动挂载（Cordis ID：`perrylink-review-miner`）：

```yaml
- insert:
    - id: perrylink-review-miner
      name: 'dsh-review-miner'
```

## 安全边界与已知限制

- **双轴隐私边界**：全部清洗、分词、聚类与归因统计均在本机离线完成（`Plugin Local-Only`）；按簇抽样的代表原句（受 `<= 8 KB` 护栏截断）与汇总指标会进入宿主 LLM 上下文（`Egress: Unknown (Host-Managed)`）。
- **非爬虫/非舆情监控**：仅分析本地存量导出评价表，不抓取电商网站、不登录店铺后台。
- **生态协同**：可与 `dsh-data-quality`、`dsh-officegen`、`dsh-bi-canvas` 协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
