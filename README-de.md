# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

**Deterministisches DeepSeek-Harness-Plugin für lokales 10k-Clustering von E-Commerce- und App-Bewertungen, Spam-/Rauschfilterung und Periodenvergleich negativer Bewertungen auf Basis von Node 24 `Intl.Segmenter`.**

> Kompatibilität: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine nativen Abhängigkeiten

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-review-miner
```

Prüfen Sie, ob `perrylink-review-miner` im Profil aktiv ist, und starten Sie die CSV-Auswertung im Chat.

## Kernfunktionen

- **Plattformübergreifende CSV-Erkennung**: Unterstützt Exporte von Taobao, JD, Douyin, Pinduoduo, Amazon und App Store (UTF-8 BOM / GB18030).
- **Spam- & Rauschfilterung**: Entfernt Standard-Lobkommentare, reine Emoji-Zeilen und wiederholten Spam.
- **Deterministische Segmentierung ohne C++**: Nutzt Node 24 `Intl.Segmenter('zh-CN')` für 100 % reproduzierbare Zählwerte.
- **Periodenvergleich & Ursachenzuordnung**: Quantifiziert Anteile und Veränderungen negativer Bewertungen und exportiert Markdown-Berichte.

## Befehle & Werkzeuge

| Werkzeug | Risiko / Zugriff | Zweck |
| --- | --- | --- |
| `review_ingest` | R1 (lokales Schreiben) | Bewertungs-CSVs importieren, deduplizieren und Spam filtern |
| `review_cluster` | R0 (nur Lesen) | Deterministisches Themen-Clustering und Häufigkeitszählung ausführen |
| `review_attribution` | R0 (nur Lesen) | Negativanteile, Beispielzitate und Periodenvergleiche berechnen |
| `review_export_report` | R1 (lokales Schreiben) | Strukturierten Markdown-Bericht exportieren |

## Konfiguration

Keine zusätzlichen Konfigurationsschlüssel erforderlich; `cordis.patch.yml` bindet das Plugin automatisch ein (Cordis-ID: `perrylink-review-miner`).

## Sicherheitsgrenzen & Einschränkungen

- Alle Bereinigungen und Clusterings laufen lokal offline ohne Scraping oder Shop-Anmeldung.
- Repräsentative Textbeispiele werden vor Übergabe an den Host-LLM-Kontext auf `<= 8 KB` begrenzt.

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
