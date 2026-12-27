import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

export interface ReviewItem {
  reviewId: string
  cohort: string
  rating: number
  date: string
  sku: string
  content: string
  sentiment: 'positive' | 'neutral' | 'negative'
  aspects: string[]
}

interface ReviewStoreFile {
  schemaVersion: 1
  cohorts: Record<string, ReviewItem[]>
}

export interface AspectCluster {
  aspect: string
  totalCount: number
  negativeCount: number
  negativeSharePct: number
  topKeywords: string[]
  sampleQuotes: string[]
}

export interface CohortComparison {
  baselineCohort: string
  targetCohort: string
  risingNegatives: Array<{
    aspect: string
    baselinePct: number
    targetPct: number
    deltaPct: number
    targetCount: number
  }>
  improvedAspects: Array<{
    aspect: string
    baselinePct: number
    targetPct: number
    deltaPct: number
  }>
}

const DEFAULT_PRAISE_PATTERNS = [
  /此用户没有填写评价/,
  /系统默认好评/,
  /该用户觉得商品很好/,
  /评价方未及时做出评价/,
  /^好评[！!。.\s]*$/,
]

const ASPECT_RULES: Array<{ aspect: string; keywords: RegExp }> = [
  { aspect: '物流与包装', keywords: /物流|快递|发货|配送|包装|破损|压扁|漏液|漏发|少发|箱子/ },
  { aspect: '质量与做工', keywords: /质量|做工|材质|异味|掉色|起球|开裂|坏了|故障|发热|噪音|漏电|卡顿|闪退|bug/i },
  { aspect: '尺码与描述不符', keywords: /尺码|偏小|偏大|色差|缩水|货不对板|图文不符|假货|太短|太长/ },
  { aspect: '续航与性能', keywords: /续航|电池|耗电|充电|发热|死机|速度慢|延迟|断连|信号/ },
  { aspect: '客服与售后', keywords: /客服|售后|退货|退款|换货|态度|推诿|敷衍|不回复|维权/ },
  { aspect: '性价比与价格', keywords: /贵|降价|性价比|不值|差价|保价|券|活动/ },
  { aspect: '口感与新鲜度', keywords: /难吃|太咸|太甜|过期|不新鲜|变质|发霉|口感/ },
]

const NEGATIVE_HINTS = /差评|垃圾|太差|失望|后悔|退货|破损|漏发|坏了|卡顿|闪退|异味|偏小|偏大|色差|态度差|敷衍|不推荐|避雷|难用|很慢|假货|发霉|变质/
const POSITIVE_HINTS = /好用|满意|不错|推荐|物流快|物美价廉|质感好|客服好|回购|性价比高|非常棒|超赞/
const STOPWORDS = new Set(['的', '了', '是', '我', '也', '就', '都', '很', '太', '不', '没', '有', '在', '和', '这', '那', '用', '买', '一个', '感觉', '还是', '真的', '比较', '非常'])

function decodeSmartText(buf: Buffer): string {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return buf.subarray(3).toString('utf8')
  }
  const utf8 = buf.toString('utf8')
  if (!utf8.includes('\ufffd')) return utf8
  try {
    return new TextDecoder('gb18030').decode(buf)
  } catch {
    return utf8
  }
}

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

function isNoiseOrDefault(text: string): boolean {
  const cleaned = text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\s\p{P}]/gu, '')
  if (cleaned.length < 3) return true
  return DEFAULT_PRAISE_PATTERNS.some((re) => re.test(text))
}

function classifyAspects(text: string): string[] {
  const matched = ASPECT_RULES.filter((r) => r.keywords.test(text)).map((r) => r.aspect)
  return matched.length > 0 ? matched : ['其他体验']
}

function classifySentiment(rating: number, text: string): ReviewItem['sentiment'] {
  if (rating > 0 && rating <= 2) return 'negative'
  if (rating === 3) return NEGATIVE_HINTS.test(text) ? 'negative' : 'neutral'
  if (NEGATIVE_HINTS.test(text) && !POSITIVE_HINTS.test(text)) return 'negative'
  if (rating >= 4 || POSITIVE_HINTS.test(text)) return 'positive'
  return 'neutral'
}

function tokenizeZh(text: string): string[] {
  const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })
  const tokens: string[] = []
  for (const seg of segmenter.segment(text)) {
    if (!seg.isWordLike) continue
    const w = seg.segment.trim().toLowerCase()
    if (w.length >= 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w)) {
      tokens.push(w)
    }
  }
  return tokens
}

async function atomicWrite(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true })
  const tmp = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmp, content, 'utf8')
  await rename(tmp, targetPath)
}

export class ReviewMinerStore {
  private readonly storePath: string

  constructor(baseDir: string) {
    this.storePath = path.join(path.resolve(baseDir), 'reviews.json')
  }

  async load(): Promise<ReviewStoreFile> {
    try {
      const raw = await readFile(this.storePath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<ReviewStoreFile>
      if (parsed.schemaVersion === 1 && parsed.cohorts) {
        return { schemaVersion: 1, cohorts: parsed.cohorts }
      }
    } catch {
      // Fresh store.
    }
    return { schemaVersion: 1, cohorts: {} }
  }

  async save(data: ReviewStoreFile): Promise<void> {
    await atomicWrite(this.storePath, JSON.stringify(data, null, 2))
  }

  async ingestCsv(
    filePath: string,
    cohort = 'default',
  ): Promise<{ cohort: string; kept: number; filteredNoise: number; filteredDuplicateShill: number }> {
    const buf = await readFile(path.resolve(filePath))
    const text = decodeSmartText(buf)
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
    const headerIdx = lines.findIndex((l) => /评价内容|评论内容|评论|review|content|body/i.test(l))
    if (headerIdx < 0) throw new Error(`No review content header found in ${filePath}`)

    const header = splitCsvLine(lines[headerIdx])
    const col = (re: RegExp) => header.findIndex((h) => re.test(h))
    const specificContentCol = header.findIndex((h) => /评价内容|评论内容|review|content|body/i.test(h))
    const contentCol = specificContentCol >= 0 ? specificContentCol : col(/评论/i)
    const ratingCol = col(/评分|星级|rating|score|stars/i)
    const dateCol = col(/时间|日期|date/i)
    const skuCol = col(/sku|规格|型号|颜色|款式|product/i)

    const store = await this.load()
    const seenCopy = new Set<string>()
    const keptItems: ReviewItem[] = []
    let filteredNoise = 0
    let filteredDuplicateShill = 0

    for (let i = headerIdx + 1; i < lines.length; i += 1) {
      const cols = splitCsvLine(lines[i])
      const content = (cols[contentCol] ?? '').trim()
      if (!content || isNoiseOrDefault(content)) {
        filteredNoise += 1
        continue
      }
      const normKey = content.replace(/[\s\p{P}]/gu, '').toLowerCase()
      if (seenCopy.has(normKey)) {
        filteredDuplicateShill += 1
        continue
      }
      seenCopy.add(normKey)

      const rating = ratingCol >= 0 ? Number(cols[ratingCol] ?? 0) || 0 : 0
      const date = dateCol >= 0 ? (cols[dateCol] ?? '').trim().slice(0, 10) : ''
      const sku = skuCol >= 0 ? (cols[skuCol] ?? '').trim() : ''
      const reviewId = createHash('sha256').update(`${cohort}|${normKey}`).digest('hex').slice(0, 12)

      keptItems.push({
        reviewId,
        cohort,
        rating,
        date,
        sku,
        content,
        sentiment: classifySentiment(rating, content),
        aspects: classifyAspects(content),
      })
    }

    store.cohorts[cohort] = keptItems
    await this.save(store)
    return { cohort, kept: keptItems.length, filteredNoise, filteredDuplicateShill }
  }

  async clusterCohort(cohort = 'default'): Promise<{ cohort: string; totalReviews: number; negativeReviews: number; clusters: AspectCluster[] }> {
    const store = await this.load()
    const items = store.cohorts[cohort] ?? []
    const negTotal = items.filter((i) => i.sentiment === 'negative').length

    const map = new Map<string, { total: number; neg: number; wordFreq: Map<string, number>; samples: string[] }>()
    for (const item of items) {
      for (const aspect of item.aspects) {
        let bucket = map.get(aspect)
        if (!bucket) {
          bucket = { total: 0, neg: 0, wordFreq: new Map(), samples: [] }
          map.set(aspect, bucket)
        }
        bucket.total += 1
        if (item.sentiment === 'negative') {
          bucket.neg += 1
          if (bucket.samples.length < 3) bucket.samples.push(item.content.slice(0, 100))
          for (const tok of tokenizeZh(item.content)) {
            bucket.wordFreq.set(tok, (bucket.wordFreq.get(tok) ?? 0) + 1)
          }
        }
      }
    }

    const clusters: AspectCluster[] = [...map.entries()]
      .map(([aspect, b]) => ({
        aspect,
        totalCount: b.total,
        negativeCount: b.neg,
        negativeSharePct: negTotal > 0 ? Number(((b.neg / negTotal) * 100).toFixed(1)) : 0,
        topKeywords: [...b.wordFreq.entries()]
          .sort((a, b2) => b2[1] - a[1])
          .slice(0, 5)
          .map(([w]) => w),
        sampleQuotes: b.samples,
      }))
      .sort((a, b) => b.negativeCount - a.negativeCount)

    return { cohort, totalReviews: items.length, negativeReviews: negTotal, clusters }
  }

  async compareCohorts(baselineCohort: string, targetCohort: string): Promise<CohortComparison> {
    const base = await this.clusterCohort(baselineCohort)
    const target = await this.clusterCohort(targetCohort)
    const baseMap = new Map(base.clusters.map((c) => [c.aspect, c]))
    const targetMap = new Map(target.clusters.map((c) => [c.aspect, c]))
    const allAspects = new Set([...baseMap.keys(), ...targetMap.keys()])

    const diffs = [...allAspects].map((aspect) => {
      const bPct = baseMap.get(aspect)?.negativeSharePct ?? 0
      const tPct = targetMap.get(aspect)?.negativeSharePct ?? 0
      return {
        aspect,
        baselinePct: bPct,
        targetPct: tPct,
        deltaPct: Number((tPct - bPct).toFixed(1)),
        targetCount: targetMap.get(aspect)?.negativeCount ?? 0,
      }
    })

    return {
      baselineCohort,
      targetCohort,
      risingNegatives: diffs.filter((d) => d.deltaPct > 0).sort((a, b) => b.deltaPct - a.deltaPct).slice(0, 5),
      improvedAspects: diffs.filter((d) => d.deltaPct < 0).sort((a, b) => a.deltaPct - b.deltaPct).slice(0, 5),
    }
  }

  async exportReportMarkdown(cohort: string, outputPath: string, compareWith?: string): Promise<{ outputPath: string; bytes: number }> {
    const res = await this.clusterCohort(cohort)
    const lines: string[] = [
      `# 商品评价差评归因报告（队列：${cohort}）`,
      '',
      `- 有效评价数：${res.totalReviews} 条 | 负面评价数：${res.negativeReviews} 条`,
      '',
      '## 差评聚类分布',
      '| 维度 | 负面数 | 占差评比 | 高频词 | 代表性原声 |',
      '| :--- | ---: | ---: | :--- | :--- |',
      ...res.clusters.map(
        (c) =>
          `| ${c.aspect} | ${c.negativeCount} | ${c.negativeSharePct}% | ${c.topKeywords.join('、') || '—'} | ${(c.sampleQuotes[0] ?? '—').replace(/\|/g, '/')} |`,
      ),
    ]

    if (compareWith) {
      const cmp = await this.compareCohorts(compareWith, cohort)
      lines.push('', `## 两期对比（${compareWith} → ${cohort}）`, '')
      lines.push('### 新增高频差评 Top 5')
      lines.push(
        ...(cmp.risingNegatives.length > 0
          ? cmp.risingNegatives.map((r) => `- **${r.aspect}**：${r.baselinePct}% → ${r.targetPct}%（+${r.deltaPct}pp，本期 ${r.targetCount} 条）`)
          : ['- 无显著上升的差评维度。']),
      )
    }

    const md = lines.join('\n') + '\n'
    const resolved = path.resolve(outputPath)
    await atomicWrite(resolved, md)
    return { outputPath: resolved, bytes: Buffer.byteLength(md, 'utf8') }
  }
}
