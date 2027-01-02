# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness 向けの 1 万件規模 EC・アプリレビューのローカルクラスタリングおよび低評価要因分析プラグイン。Node 24 標準の `Intl.Segmenter` により C++ 依存なしで再現性 100% の集計を実現します。**

> 互換性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ネイティブ依存ゼロ

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-review-miner
```

`perrylink-review-miner` の有効化を確認後、チャットからレビュー CSV の取り込み・クラスタリング・レポート出力を実行できます。

## コア機能

- **マルチプラットフォーム CSV 自動判別**：Taobao、JD、Douyin、Pinduoduo、Amazon、App Store 出力（UTF-8 BOM / GB18030）に対応。
- **ノイズ・サクラレビュー除去**：既定の高評価文・絵文字のみ・重複スパムを前処理で除外。
- **C++ 不要の決定論的形態素分割**：Node 24 内蔵 `Intl.Segmenter('zh-CN')` を使用し集計結果を完全再現。
- **2 期間比較と低評価帰属分析**：課題別の低評価比率と増減を算出し Markdown レポートを出力。

## コマンドとツール

| ツール名 | 権限/リスク | 用途 |
| --- | --- | --- |
| `review_ingest` | R1（ローカル書込） | レビュー CSV を取り込み、重複・サクラ・既定高評価を除去 |
| `review_cluster` | R0（読取専用） | `Intl.Segmenter` で決定論的トピッククラスタリングと頻度集計を実行 |
| `review_attribution` | R0（読取専用） | 低評価要因比率・代表引用・2 期間差分を算出 |
| `review_export_report` | R1（ローカル書込） | 構造化 Markdown 振り返りレポートを出力 |

## 設定

追加の設定キーは不要です。`cordis.patch.yml`（Cordis ID: `perrylink-review-miner`）により自動マウントされます。

## セキュリティ境界と制限事項

- すべてのクレンジング・分割・集計はローカルオフラインで実行され、EC サイトのスクレイピングは行いません。
- 代表サンプルは `<= 8 KB` ガードレールで制限された上でホスト LLM コンテキストに渡されます。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
