import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { ReviewMinerStore } from '../lib/core/engine.js'

test('ReviewMinerStore: shill/default filtering, Intl.Segmenter clustering & cohort comparison', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-review-miner-test-'))
  const v1Csv = path.join(dir, 'v1.csv')
  const v2Csv = path.join(dir, 'v2.csv')

  writeFileSync(
    v1Csv,
    [
      '评论时间,评分,规格,评价内容',
      '2026-10-01,5,黑色,此用户没有填写评价',
      '2026-10-02,5,黑色,物流很快包装完好非常满意',
      '2026-10-02,5,黑色,物流很快包装完好非常满意', // duplicate shill
      '2026-10-03,1,黑色,快递箱子压扁了包装破损严重',
      '2026-10-04,2,黑色,电池续航太短一天充两次',
    ].join('\n'),
    'utf8',
  )

  writeFileSync(
    v2Csv,
    [
      '评论时间,评分,规格,评价内容',
      '2026-12-01,1,黑色,客服态度极差退货推诿不回复',
      '2026-12-02,1,黑色,售后敷衍退款一直不处理',
      '2026-12-03,2,黑色,快递箱子还是破损',
    ].join('\n'),
    'utf8',
  )

  const store = new ReviewMinerStore(path.join(dir, 'store'))
  const ing1 = await store.ingestCsv(v1Csv, 'v1')
  assert.equal(ing1.filteredNoise, 1)
  assert.equal(ing1.filteredDuplicateShill, 1)
  assert.equal(ing1.kept, 3)

  await store.ingestCsv(v2Csv, 'v2')
  const cmp = await store.compareCohorts('v1', 'v2')
  assert.equal(cmp.risingNegatives[0].aspect, '客服与售后')
  assert.ok(cmp.risingNegatives[0].deltaPct > 50)
})
