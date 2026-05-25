import { evaluateCell } from './formulaParser'

export function escapeCsvValue(val: string): string {
  const clean = val.replace(/"/g, '""')
  if (clean.includes(',') || clean.includes('\n') || clean.includes('"')) {
    return `"${clean}"`
  }
  return clean
}

export function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}

export function exportToCsv(
  columns: string[],
  rows: number[],
  cells: Record<string, string>,
  fileName: string
): void {
  const headerLine = [''].concat(columns).map(escapeCsvValue).join(',')
  const dataLines = rows.map((row) => {
    const lineValues = [row.toString()]
    columns.forEach((col) => {
      const cellId = `${col}${row}`
      const val = evaluateCell(cellId, cells)
      lineValues.push(val)
    })
    return lineValues.map(escapeCsvValue).join(',')
  })

  const csvContent = [headerLine].concat(dataLines).join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${fileName}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportToJson(data: any, fileName: string): void {
  const jsonContent = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${fileName}.json`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function importCsv(csvContent: string): {
  columns: string[]
  rows: number[]
  cells: Record<string, string>
} {
  const lines = csvContent.split(/\r?\n/).filter((line) => line.trim().length > 0)
  if (lines.length === 0) {
    return { columns: [], rows: [], cells: {} }
  }

  const headerCells = parseCsvLine(lines[0])
  const columns = headerCells.slice(1).map((c) => c.trim())

  const rows: number[] = []
  const cells: Record<string, string> = {}

  for (let i = 1; i < lines.length; i++) {
    const lineCells = parseCsvLine(lines[i])
    if (lineCells.length === 0) continue

    const rowNum = parseInt(lineCells[0], 10)
    if (isNaN(rowNum)) continue

    rows.push(rowNum)

    columns.forEach((col, colIdx) => {
      const val = lineCells[colIdx + 1]
      if (val !== undefined && val !== '') {
        cells[`${col}${rowNum}`] = val
      }
    })
  }

  return { columns, rows, cells }
}
