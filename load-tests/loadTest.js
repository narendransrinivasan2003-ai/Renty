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

async function runVirtualUser(vuId, endTimeMs, statsByEndpoint, vuStats) {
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
      vuStats[vuId].latencies.push(dt)
      if (res.ok) {
        bucket.ok += 1
        vuStats[vuId].ok += 1
      } else {
        bucket.fail += 1
        vuStats[vuId].fail += 1
      }
    } catch {
      const dt = performance.now() - t0
      bucket.latencies.push(dt)
      bucket.fail += 1
      vuStats[vuId].latencies.push(dt)
      vuStats[vuId].fail += 1
    }
  }
}

function buildLoadTestCases(overall, byEndpoint, vuStats, elapsedSec) {
  const cases = []
  let idx = 1
  const addCase = (module, name, passed, durationMs, details) => {
    cases.push({
      id: `LOAD-${String(idx++).padStart(3, '0')}`,
      module,
      name,
      status: passed ? 'PASS' : 'FAIL',
      durationMs: Math.round(durationMs),
      details,
      timestamp: new Date().toISOString()
    })
  }

  addCase('Overall SLA', 'Minimum throughput >= 50 req/sec', overall.rps >= 50, overall.avgMs, `Measured ${overall.rps} req/sec`)
  addCase('Overall SLA', 'Error rate <= 1%', overall.errorRate <= 1, overall.avgMs, `Error rate ${overall.errorRate}%`)
  addCase('Overall SLA', 'Average response time <= 500ms', overall.avgMs <= 500, overall.avgMs, `Avg ${overall.avgMs}ms`)
  addCase('Overall SLA', '95th percentile latency <= 1500ms', overall.p95Ms <= 1500, overall.p95Ms, `p95 ${overall.p95Ms}ms`)
  addCase('Overall SLA', 'Minimum response time recorded', overall.total > 0, overall.minMs, `Min ${overall.minMs}ms`)

  for (const ep of byEndpoint) {
    addCase('Endpoint SLA', `${ep.name} error rate <= 1%`, ep.errorRate <= 1, ep.avgMs, `${ep.okCount}/${ep.total} OK (${ep.errorRate}% err)`)
    addCase('Endpoint SLA', `${ep.name} avg latency <= 500ms`, ep.avgMs <= 500, ep.avgMs, `Avg ${ep.avgMs}ms, RPS ${ep.rps}`)
  }

  // 100 Virtual User stability checks (1 per VU)
  vuStats.forEach((vu, i) => {
    const vuSummary = summarize(vu.latencies, vu.ok, vu.fail, elapsedSec)
    addCase(
      'Virtual Users',
      `Virtual User #${i + 1} completed requests with <= 1% errors`,
      vuSummary.total > 0 && vuSummary.errorRate <= 1,
      vuSummary.avgMs,
      `Requests: ${vuSummary.total}, Avg: ${vuSummary.avgMs}ms, Max: ${vuSummary.maxMs}ms, Errors: ${vuSummary.failCount}`
    )
  })

  return cases
}

async function writeExcelReport({ overall, byEndpoint, testCases, startedAt, finishedAt, elapsedSec }) {
  const reportsDir = path.join(__dirname, 'reports')
  fs.mkdirSync(reportsDir, { recursive: true })
  const reportPath = path.join(reportsDir, 'renty-load-test-report.xlsx')

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Renty Baseline Load Tester'
  workbook.created = new Date()

  const summarySheet = workbook.addWorksheet('Summary', { views: [{ showGridLines: true }] })
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 42 }
  ]

  const title = summarySheet.getRow(1)
  title.values = ['Renty API — Baseline / Load Test Report', '']
  summarySheet.mergeCells('A1:B1')
  title.font = { size: 15, bold: true, color: { argb: 'FFFFFFFF' } }
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }
  title.alignment = { vertical: 'middle', indent: 1 }
  title.height = 32

  const passedCases = testCases.filter((c) => c.status === 'PASS').length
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
    ['95th Percentile (p95)', `${overall.p95Ms} ms`],
    ['SLA & VU Test Cases Passed', `${passedCases} / ${testCases.length}`]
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

  const casesSheet = workbook.addWorksheet('Test Results', {
    views: [{ state: 'frozen', ySplit: 1 }]
  })
  casesSheet.columns = [
    { header: 'Test ID', key: 'id', width: 14 },
    { header: 'Module', key: 'module', width: 18 },
    { header: 'Test Case', key: 'name', width: 46 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Avg Latency (ms)', key: 'durationMs', width: 16 },
    { header: 'Details', key: 'details', width: 48 },
    { header: 'Timestamp', key: 'timestamp', width: 24 }
  ]

  const caseHeader = casesSheet.getRow(1)
  caseHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  caseHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }
  caseHeader.height = 26

  for (const tc of testCases) {
    const row = casesSheet.addRow(tc)
    row.height = 20
    const statusCell = row.getCell('status')
    statusCell.alignment = { vertical: 'middle', horizontal: 'center' }
    if (tc.status === 'PASS') {
      statusCell.font = { bold: true, color: { argb: 'FF15803D' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }
    } else {
      statusCell.font = { bold: true, color: { argb: 'FFDC2626' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }
    }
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
  const vuStats = Array.from({ length: VUS }, () => ({ latencies: [], ok: 0, fail: 0 }))

  const startedAt = new Date()
  const endTimeMs = Date.now() + DURATION_SEC * 1000

  await Promise.all(
    Array.from({ length: VUS }, (_, i) => runVirtualUser(i, endTimeMs, statsByEndpoint, vuStats))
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
  const testCases = buildLoadTestCases(overall, byEndpoint, vuStats, elapsedSec)

  console.log('=== Load Test Results ===')
  console.log(`Requests per second (RPS): ${overall.rps} req/sec`)
  console.log(`Total Requests:            ${overall.total} (OK: ${overall.okCount}, Failed: ${overall.failCount})`)
  console.log(`Response Time -> Avg: ${overall.avgMs}ms | Min: ${overall.minMs}ms | Max: ${overall.maxMs}ms | p95: ${overall.p95Ms}ms`)
  console.log(`SLA & VU Test Cases:       ${testCases.filter((c) => c.status === 'PASS').length}/${testCases.length} passed`)

  const reportPath = await writeExcelReport({ overall, byEndpoint, testCases, startedAt, finishedAt, elapsedSec })
  console.log(`\n📊 Excel load test report generated: ${reportPath}`)

  if (testCases.some((c) => c.status === 'FAIL')) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('Load test failed:', err)
  process.exit(1)
})
