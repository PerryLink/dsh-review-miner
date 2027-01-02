# dsh-review-miner

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Plugin DeepSeek Harness pour le regroupement déterministe d'avis e-commerce et d'applications (échelle 10k), le filtrage du bruit/faux avis et l'attribution des avis négatifs inter-périodes, basé sur `Intl.Segmenter` natif de Node 24.**

> Compatibilité : DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance native

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-review-miner
```

Vérifiez que `perrylink-review-miner` est monté dans votre profil puis lancez l'analyse CSV depuis le chat.

## Capacités clés

- **Détection multi-plateforme** : Prend en charge les exports CSV Taobao, JD, Douyin, Pinduoduo, Amazon et App Store (UTF-8 BOM / GB18030).
- **Filtrage du bruit et du spam** : Supprime les avis positifs par défaut, lignes composées d'émojis et textes répétitifs.
- **Segmentation déterministe sans C++** : Utilise `Intl.Segmenter('zh-CN')` de Node 24 pour des comptages 100 % reproductibles.
- **Attribution inter-périodes** : Mesure l'évolution des avis négatifs par axe et exporte un rapport Markdown structuré.

## Commandes et outils

| Outil | Risque / Accès | Rôle |
| --- | --- | --- |
| `review_ingest` | R1 (écriture locale) | Importer des CSV multi-plateformes avec déduplication et filtrage anti-spam |
| `review_cluster` | R0 (lecture seule) | Exécuter le regroupement thématique déterministe et le comptage |
| `review_attribution` | R0 (lecture seule) | Calculer les parts d'avis négatifs, extraits représentatifs et écarts entre périodes |
| `review_export_report` | R1 (écriture locale) | Exporter un rapport post-mortem Markdown |

## Configuration

Aucune clé de configuration supplémentaire n'est requise ; `cordis.patch.yml` monte le plugin automatiquement (Cordis ID : `perrylink-review-miner`).

## Limites de sécurité et restrictions

- Tout le nettoyage et le regroupement s'exécutent localement hors ligne, sans scraping ni connexion aux portails marchands.
- Les extraits représentatifs sont plafonnés à `<= 8 KB` avant d'entrer dans le contexte LLM de l'hôte.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
