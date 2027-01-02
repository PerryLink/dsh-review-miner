# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Complemento de DeepSeek Harness para agrupación determinista de reseñas de comercio electrónico y apps a escala de 10k, filtrado de ruido/reseñas falsas y atribución de reseñas negativas entre periodos, impulsado por `Intl.Segmenter` nativo de Node 24.**

> Compatibilidad: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Cero dependencias nativas

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-review-miner
```

Verifica que `perrylink-review-miner` esté montado en tu perfil y ejecuta el análisis de CSV desde el chat.

## Capacidades principales

- **Detección automática de encabezados**: Compatible con CSV exportados de Taobao, JD, Douyin, Pinduoduo, Amazon y App Store (UTF-8 BOM / GB18030).
- **Filtrado de ruido y reseñas falsas**: Elimina elogios predeterminados del sistema, filas solo de emojis y spam repetitivo.
- **Segmentación determinista sin C++**: Usa `Intl.Segmenter('zh-CN')` integrado en Node 24 para conteos 100% reproducibles.
- **Atribución entre periodos**: Cuantifica variaciones de reseñas negativas por dimensión y exporta informes Markdown.

## Comandos y herramientas

| Herramienta | Riesgo / Acceso | Propósito |
| --- | --- | --- |
| `review_ingest` | R1 (escritura local) | Importar CSV multiplataforma y filtrar duplicados, spam y elogios por defecto |
| `review_cluster` | R0 (solo lectura) | Ejecutar agrupación temática determinista y conteo de frecuencias |
| `review_attribution` | R0 (solo lectura) | Calcular participación por dimensión, citas representativas y deltas entre periodos |
| `review_export_report` | R1 (escritura local) | Exportar informe estructurado en Markdown |

## Configuración

No requiere claves adicionales; `cordis.patch.yml` monta el complemento automáticamente (Cordis ID: `perrylink-review-miner`).

## Límites de seguridad y restricciones

- Todo el procesamiento se ejecuta localmente sin conexión; no realiza scraping ni inicia sesión en tiendas.
- Las citas representativas se limitan a `<= 8 KB` antes de enviarse al contexto del LLM del host.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
