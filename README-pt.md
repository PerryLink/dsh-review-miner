# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Plugin para DeepSeek Harness de agrupamento determinístico de avaliações de e-commerce e apps em escala de 10k, filtragem de ruído/avaliações falsas e atribuição de avaliações negativas entre períodos, usando `Intl.Segmenter` nativo do Node 24.**

> Compatibilidade: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero dependências nativas

## Início rápido

```bash
dsh plugin --profile <name> add dsh-review-miner
```

Confirme que `perrylink-review-miner` está montado no seu perfil e inicie a análise de avaliações CSV pelo chat.

## Recursos principais

- **Detecção automática de cabeçalhos**: Suporta CSVs exportados do Taobao, JD, Douyin, Pinduoduo, Amazon e App Store (UTF-8 BOM / GB18030).
- **Filtragem de ruído e spam**: Remove elogios padrão do sistema, linhas apenas com emojis e texto repetitivo.
- **Segmentação determinística sem C++**: Usa `Intl.Segmenter('zh-CN')` nativo do Node 24 para contagens 100% reproduzíveis.
- **Atribuição período a período**: Mede variações nas dimensões de avaliações negativas e exporta relatórios em Markdown.

## Comandos e ferramentas

| Ferramenta | Risco / Acesso | Finalidade |
| --- | --- | --- |
| `review_ingest` | R1 (escrita local) | Importar CSVs multiplataforma com deduplicação e filtragem de spam |
| `review_cluster` | R0 (somente leitura) | Executar agrupamento temático determinístico e contagem de frequência |
| `review_attribution` | R0 (somente leitura) | Calcular participação por dimensão, citações representativas e variações entre períodos |
| `review_export_report` | R1 (escrita local) | Exportar relatório estruturado em Markdown |

## Configuração

Nenhuma chave de configuração adicional é necessária; `cordis.patch.yml` monta o plugin automaticamente (Cordis ID: `perrylink-review-miner`).

## Limites de segurança e restrições

- Todo o processamento ocorre localmente offline; sem scraping nem login em contas de loja.
- Amostras representativas respeitam o limite de `<= 8 KB` antes de entrar no contexto do LLM do host.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
