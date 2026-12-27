import { defineTool } from '@deepseek-ai/dsh-tools'
import type { ReviewMinerStore } from '../core/engine.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

function assertNotAborted(fiberSignal?: AbortSignal, execSignal?: AbortSignal): void {
  const signals = [fiberSignal, execSignal].filter((s): s is AbortSignal => Boolean(s))
  if (signals.length === 0) return
  const merged = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
  if (merged.aborted) throw new Error('Operation cancelled')
}

export function createTools(store: ReviewMinerStore, fiberSignal?: AbortSignal) {
  const reviewIngest = defineTool({
    name: 'review_ingest',
    isConcurrencySafe: () => false,
    description:
      'Ingest e-commerce or App Store review CSV (auto-detecting GB18030/UTF-8 BOM and headers), filtering system default praise and duplicate shill copy into a named cohort.',
    parameters: {
      csv_path: { type: 'string', required: true, description: 'Local path to exported reviews CSV' },
      cohort: { type: 'string', description: 'Cohort name (e.g. v1, v2, competitor; default "default")' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          cohort: { type: 'string', required: true },
          kept: { type: 'number', required: true },
          filtered_noise: { type: 'number', required: true },
          filtered_duplicate_shill: { type: 'number', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Cohort "${value.cohort}": kept ${value.kept} authentic reviews (filtered ${value.filtered_noise} noise/default praise, ${value.filtered_duplicate_shill} duplicate shills).`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await store.ingestCsv(args.csv_path, args.cohort ?? 'default')
      return {
        cohort: res.cohort,
        kept: res.kept,
        filtered_noise: res.filteredNoise,
        filtered_duplicate_shill: res.filteredDuplicateShill,
      }
    },
  })

  const reviewCluster = defineTool({
    name: 'review_cluster',
    isConcurrencySafe: () => true,
    description:
      'Deterministically cluster reviews by product aspect using Node Intl.Segmenter("zh-CN") and compute exact negative-review shares and top keywords.',
    parameters: {
      cohort: { type: 'string', description: 'Cohort name (default "default")' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          cohort: { type: 'string', required: true },
          total_reviews: { type: 'number', required: true },
          negative_reviews: { type: 'number', required: true },
          clusters: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Cohort "${value.cohort}" (${value.negative_reviews}/${value.total_reviews} negative):\n${value.clusters.join('\n')}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await store.clusterCohort(args.cohort ?? 'default')
      return {
        cohort: res.cohort,
        total_reviews: res.totalReviews,
        negative_reviews: res.negativeReviews,
        clusters: res.clusters.map(
          (c) => `${c.aspect}: ${c.negativeCount} neg (${c.negativeSharePct}%) | keywords: ${c.topKeywords.join(', ') || 'none'}`,
        ),
      }
    },
  })

  const reviewAttribution = defineTool({
    name: 'review_attribution',
    isConcurrencySafe: () => true,
    description:
      'Compare two cohorts (e.g. before vs after redesign, or self vs competitor) to surface Top 5 rising negative-review aspects and improved dimensions.',
    parameters: {
      baseline_cohort: { type: 'string', required: true, description: 'Baseline cohort name (e.g. v1)' },
      target_cohort: { type: 'string', required: true, description: 'Target cohort name (e.g. v2)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          rising_negatives: { type: 'array', items: { type: 'string' }, required: true },
          improved_aspects: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Rising negatives:\n${value.rising_negatives.join('\n') || 'None'}\n\nImproved:\n${value.improved_aspects.join('\n') || 'None'}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const cmp = await store.compareCohorts(args.baseline_cohort, args.target_cohort)
      return {
        rising_negatives: cmp.risingNegatives.map(
          (r) => `${r.aspect}: ${r.baselinePct}% -> ${r.targetPct}% (+${r.deltaPct}pp, ${r.targetCount} neg)`,
        ),
        improved_aspects: cmp.improvedAspects.map(
          (r) => `${r.aspect}: ${r.baselinePct}% -> ${r.targetPct}% (${r.deltaPct}pp)`,
        ),
      }
    },
  })

  const reviewExportReport = defineTool({
    name: 'review_export_report',
    isConcurrencySafe: () => false,
    description:
      'Export a Markdown review attribution report (optionally with period-over-period comparison) atomically to disk.',
    parameters: {
      cohort: { type: 'string', required: true, description: 'Primary cohort to report' },
      output_path: { type: 'string', required: true, description: 'Destination Markdown path' },
      compare_with: { type: 'string', description: 'Optional baseline cohort for delta section' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          output_path: { type: 'string', required: true },
          bytes: { type: 'number', required: true },
        },
      },
      render: (_args, value) => text(`Exported review report (${value.bytes} bytes) to ${value.output_path}`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await store.exportReportMarkdown(args.cohort, args.output_path, args.compare_with)
      return { output_path: res.outputPath, bytes: res.bytes }
    },
  })

  return [reviewIngest, reviewCluster, reviewAttribution, reviewExportReport]
}
