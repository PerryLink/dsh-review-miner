# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的萬級商品評價本地聚類與差評歸因外掛：自動識別主流電商平台評價表、過濾刷單與系統預設好評、基於 Node 24 原生 `Intl.Segmenter` 進行確定性聚類與兩期差評對比。**

> 相容性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生相依

## 快速上手

```bash
dsh plugin --profile <name> add dsh-review-miner
```

確認 `perrylink-review-miner` 已掛載後，即可在對話中匯入評價 CSV 執行聚類與差評歸因。

## 核心能力

- **多平台欄位自動嗅探**：相容淘寶、京東、抖店、拼多多、Amazon 與 App Store 匯出 CSV（UTF-8 BOM / GB18030）。
- **水評與刷單前置淨化**：過濾系統預設好評、純表情、極短無意義文字與高重複水軍文案。
- **零 C++ 確定性分詞聚類**：使用 Node 24 內建 `Intl.Segmenter('zh-CN')`，統計口徑 100% 可重現。
- **兩期對比與差評歸因**：量化各問題維度差評占比與環比變化，輸出 Markdown 復盤報告。

## 指令與工具

| 工具名 | 權限/風險 | 用途 |
| --- | --- | --- |
| `review_ingest` | R1（本地寫入） | 匯入多平台評價表並去重、去刷單與預設好評 |
| `review_cluster` | R0（唯讀） | 基於 `Intl.Segmenter` 執行確定性主題聚類與頻次統計 |
| `review_attribution` | R0（唯讀） | 計算差評維度歸因占比、代表原句與兩期對比 |
| `review_export_report` | R1（本地寫入） | 匯出結構化 Markdown 復盤報告 |

## 配置

無需額外設定鍵，透過 `cordis.patch.yml` 自動掛載（Cordis ID：`perrylink-review-miner`）。

## 安全邊界與已知限制

- 全部清洗、分詞與聚類皆於本機離線完成，不抓取電商網站、不登入商家後台。
- 代表樣例經 `<= 8 KB` 護欄截斷後再交由宿主模型潤色。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款。
