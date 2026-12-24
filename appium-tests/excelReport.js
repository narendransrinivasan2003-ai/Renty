import fs from 'node:fs'
import path from 'node:path'
import ExcelJS from 'exceljs'

/**
 * Generates a formatted Excel (.xlsx) analysis report with Summary and Test Results sheets.
 */
export async function generateExcelReport({
  results,
  platform,
  deviceName,
  appiumUrl,
  startedAt,
  finishedAt,
  outputDir
}) {
  fs.mkdirSync(outputDir, { recursive: true })
  const reportPath = path.join(outputDir, 'renty-mobile-e2e-report.xlsx')

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Renty Appium E2E Suite'
  workbook.created = new Date()

  const total = results.length
  const passed = results.filter((r) => r.status === 'PASS').length
  const failed = results.filter((r) => r.status === 'FAIL').length
  const skipped = results.filter((r) => r.status === 'SKIP').length
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0'
  const totalDurationMs = results.reduce((sum, r) => sum + r.durationMs, 0)

  const summarySheet = workbook.addWorksheet('Summary', {
    views: [{ showGridLines: true }]
  })

  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 28 },
    { header: 'Value', key: 'value', width: 46 }
  ]

  const titleRow = summarySheet.getRow(1)
  titleRow.values = ['Renty Mobile — Appium E2E Test Analysis', '']
  summarySheet.mergeCells('A1:B1')
  titleRow.font = { size: 15, bold: true, color: { argb: 'FFFFFFFF' } }
  titleRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }
  titleRow.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
  titleRow.height = 32

  const summaryRows = [
    ['Target Platform', platform.toUpperCase()],
    ['Device / Emulator', deviceName],
    ['Appium Server URL', appiumUrl],
    ['Started At', startedAt.toISOString()],
    ['Finished At', finishedAt.toISOString()],
    ['Total Execution Time', `${(totalDurationMs / 1000).toFixed(2)} s`],
    ['Total Test Cases', total],
    ['Passed', passed],
    ['Failed', failed],
    ['Skipped', skipped],
    ['Pass Rate', `${passRate}%`]
  ]

  summaryRows.forEach(([metric, value], idx) => {
    const row = summarySheet.addRow({ metric, value })
    row.font = { size: 11 }
    row.getCell(1).font = { bold: true, size: 11 }
    if (metric === 'Passed') {
      row.getCell(2).font = { bold: true, color: { argb: 'FF15803D' } }
    } else if (metric === 'Failed' && failed > 0) {
      row.getCell(2).font = { bold: true, color: { argb: 'FFDC2626' } }
    }
    if (idx % 2 === 1) {
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F7FC' } }
    }
    row.height = 22
  })

  summarySheet.addRow([])
  const modHeader = summarySheet.addRow(['Module Breakdown', 'Pass / Total'])
  modHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  modHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6D28D9' } }
  modHeader.height = 24

  const modules = [...new Set(results.map((r) => r.module))]
  for (const mod of modules) {
    const modItems = results.filter((r) => r.module === mod)
    const modPass = modItems.filter((r) => r.status === 'PASS').length
    const row = summarySheet.addRow([mod, `${modPass} / ${modItems.length} passed`])
    row.height = 20
  }

  const detailSheet = workbook.addWorksheet('Test Results', {
    views: [{ state: 'frozen', ySplit: 1 }]
  })

  detailSheet.columns = [
    { header: 'Test ID', key: 'id', width: 12 },
    { header: 'Module', key: 'module', width: 20 },
    { header: 'Test Case', key: 'name', width: 40 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 15 },
    { header: 'Details / Notes', key: 'details', width: 55 },
    { header: 'Timestamp', key: 'timestamp', width: 24 }
  ]

  const headerRow = detailSheet.getRow(1)
  headerRow.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' }
  headerRow.height = 26

  for (const item of results) {
    const row = detailSheet.addRow(item)
    row.height = 22
    row.alignment = { vertical: 'middle', wrapText: true }

    const statusCell = row.getCell('status')
    statusCell.alignment = { vertical: 'middle', horizontal: 'center' }
    if (item.status === 'PASS') {
      statusCell.font = { bold: true, color: { argb: 'FF15803D' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } }
    } else if (item.status === 'FAIL') {
      statusCell.font = { bold: true, color: { argb: 'FFDC2626' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } }
    } else {
      statusCell.font = { bold: true, color: { argb: 'FFB45309' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } }
    }
  }

  await workbook.xlsx.writeFile(reportPath)
  return reportPath
}
