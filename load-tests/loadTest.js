import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BASE_URL = (process.env.BASE_URL || 'http://localhost/backend').replace(/\/$/, '')
const VUS = Number(process.env.VUS || 100)
const DURATION_SEC = Number(process.env.DURATION_SEC || 60)

const ENDPOINTS = [
  { name: 'GET /getproduct.php', method: 'GET', path: '/getproduct.php' },
  { name: 'GET /get_reviews.php', method: 'GET', path: '/get_reviews.php' },
  { name: 'GET /get_reviews.php?email=...', method: 'GET', path: '/get_reviews.php?email=naren123@gmail.com' },
  {
    name: 'POST /get_items.php',
    method: 'POST',
    path: '/get_items.php',
    body: () => {
      const form = new FormData()
      form.append('email', 'naren123@gmail.com')
      return form
    }
  }
]

function percentile(sorted, p) {
  if (sorted.length === 0) return 0
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))
  return sorted[idx]
}

function summarize(latencies, okCount, failCount, elapsedSec) {
  const total = okCount + failCount
  const sorted = [...latencies].sort((a, b) => a - b)
  const sum = sorted.reduce((acc, v) => acc + v, 0)
  return {
    total,
    okCount,
    failCount,
    rps: elapsedSec > 0 ? +(total / elapsedSec).toFixed(2) : 0,
    avgMs: sorted.length > 0 ? Math.round(sum / sorted.length) : 0,
    minMs: sorted.length > 0 ? Math.round(sorted[0]) : 0,
    maxMs: sorted.length > 0 ? Math.round(sorted[sorted.length - 1]) : 0,
    p95Ms: Math.round(percentile(sorted, 95)),
    errorRate: total > 0 ? +((failCount / total) * 100).toFixed(2) : 0
  }
}

async function runVirtualUser(vuId, endTimeMs, statsByEndpoint) {
  let step = vuId
  while (Date.now() < endTimeMs) {
    const ep = ENDPOINTS[step % ENDPOINTS.length]
    step += 1
    const bucket = statsByEndpoint.get(ep.name)
    const t0 = performance.now()
    try {
      const res = await fetch(`${BASE_URL}${ep.path}`, {
        method: ep.method,
        ...(ep.body ? { body: ep.body() } : {})
      })
      await res.arrayBuffer()
      const dt = performance.now() - t0
      bucket.latencies.push(dt)
      if (res.ok) {
        bucket.ok += 1
      } else {
        bucket.fail += 1
      }
    } catch {
      const dt = performance.now() - t0
      bucket.latencies.push(dt)
      bucket.fail += 1
    }
  }
}

async function writeExcelReport({ overall, byEndpoint, startedAt, finishedAt, elapsedSec }) {
  const reportsDir = path.join(__dirname, 'reports')
  fs.mkdirSync(reportsDir, { recursive: true })
  const reportPath = path.join(reportsDir, 'renty-load-test-report.xlsx')

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Renty Baseline Load Tester'
  workbook.created = new Date()

  const summarySheet = workbook.addWorksheet('Summary', { views: [{ showGridLines: true }] })
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 30 },
    { header: 'Value', key: 'value', width: 40 }
  ]

  const title = summarySheet.getRow(1)
  title.values = ['Renty API — Baseline / Load Test Report', '']
  summarySheet.mergeCells('A1:B1')
  title.font = { size: 15, bold: true, color: { argb: 'FFFFFFFF' } }
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }
  title.alignment = { vertical: 'middle', indent: 1 }
  title.height = 32

  const rows = [
    ['Base URL', BASE_URL],
    ['Virtual Users (Concurrent)', VUS],
    ['Configured Duration', `${DURATION_SEC} s`],
    ['Actual Elapsed Time', `${elapsedSec.toFixed(2)} s`],
    ['Started At', startedAt.toISOString()],
    ['Finished At', finishedAt.toISOString()],
    ['Total Requests Sent', overall.total],
    ['Successful Requests (2xx)', overall.okCount],
    ['Failed Requests', overall.failCount],
    ['Error Rate', `${overall.errorRate}%`],
    ['Requests per Second (RPS)', `${overall.rps} req/sec`],
    ['Average Response Time', `${overall.avgMs} ms`],
    ['Min Response Time (Fastest)', `${overall.minMs} ms`],
    ['Max Response Time (Slowest)', `${overall.maxMs} ms`],
    ['95th Percentile (p95)', `${overall.p95Ms} ms`]
  ]

  rows.forEach(([metric, value], idx) => {
    const row = summarySheet.addRow({ metric, value })
    row.getCell(1).font = { bold: true, size: 11 }
    row.getCell(2).font = { size: 11 }
    if (metric === 'Requests per Second (RPS)') {
      row.getCell(2).font = { bold: true, size: 12, color: { argb: 'FF4F46E5' } }
    }
    if (idx % 2 === 1) {
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F7FC' } }
    }
    row.height = 22
  })

  const epSheet = workbook.addWorksheet('Endpoint Breakdown', {
    views: [{ state: 'frozen', ySplit: 1 }]
  })
  epSheet.columns = [
    { header: 'Endpoint', key: 'name', width: 32 },
    { header: 'Total Requests', key: 'total', width: 16 },
    { header: 'OK', key: 'okCount', width: 12 },
    { header: 'Failed', key: 'failCount', width: 12 },
    { header: 'RPS (req/sec)', key: 'rps', width: 15 },
    { header: 'Avg (ms)', key: 'avgMs', width: 12 },
    { header: 'Min (ms)', key: 'minMs', width: 12 },
    { header: 'Max (ms)', key: 'maxMs', width: 12 },
    { header: 'p95 (ms)', key: 'p95Ms', width: 12 },
    { header: 'Error Rate %', key: 'errorRate', width: 14 }
  ]

  const epHeader = epSheet.getRow(1)
  epHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  epHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6D28D9' } }
  epHeader.height = 26

  for (const item of byEndpoint) {
    const row = epSheet.addRow(item)
    row.height = 22
  }

  await workbook.xlsx.writeFile(reportPath)
  return reportPath
}

async function main() {
  console.log(`🚀 Starting Baseline Load Test: ${VUS} virtual users for ${DURATION_SEC}s against ${BASE_URL}\n`)

  const statsByEndpoint = new Map()
  for (const ep of ENDPOINTS) {
    statsByEndpoint.set(ep.name, { latencies: [], ok: 0, fail: 0 })
  }

  const startedAt = new Date()
  const endTimeMs = Date.now() + DURATION_SEC * 1000

  await Promise.all(
    Array.from({ length: VUS }, (_, i) => runVirtualUser(i, endTimeMs, statsByEndpoint))
  )

  const finishedAt = new Date()
  const elapsedSec = (finishedAt.getTime() - startedAt.getTime()) / 1000

  const allLatencies = []
  let totalOk = 0
  let totalFail = 0
  const byEndpoint = []

  for (const [name, bucket] of statsByEndpoint.entries()) {
    allLatencies.push(...bucket.latencies)
    totalOk += bucket.ok
    totalFail += bucket.fail
    byEndpoint.push({ name, ...summarize(bucket.latencies, bucket.ok, bucket.fail, elapsedSec) })
  }

  const overall = summarize(allLatencies, totalOk, totalFail, elapsedSec)

  console.log('=== Load Test Results ===')
  console.log(`Requests per second (RPS): ${overall.rps} req/sec`)
  console.log(`Total Requests:            ${overall.total} (OK: ${overall.okCount}, Failed: ${overall.failCount})`)
  console.log(`Response Time -> Avg: ${overall.avgMs}ms | Min: ${overall.minMs}ms | Max: ${overall.maxMs}ms | p95: ${overall.p95Ms}ms`)

  const reportPath = await writeExcelReport({ overall, byEndpoint, startedAt, finishedAt, elapsedSec })
  console.log(`\n📊 Excel load test report generated: ${reportPath}`)
}

main().catch((err) => {
  console.error('Load test failed:', err)
  process.exit(1)
})
