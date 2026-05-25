export function parseCellCoordinate(coord: string): { col: string; row: number } {
  const match = coord.match(/^([A-Z]+)([0-9]+)$/)
  if (!match) return { col: '', row: 0 }
  return { col: match[1], row: parseInt(match[2], 10) }
}

export function colToNumber(col: string): number {
  let num = 0
  for (let i = 0; i < col.length; i++) {
    num = num * 26 + (col.charCodeAt(i) - 64)
  }
  return num
}

export function numberToCol(num: number): string {
  let col = ''
  let temp = num
  while (temp > 0) {
    const rem = (temp - 1) % 26
    col = String.fromCharCode(65 + rem) + col
    temp = Math.floor((temp - 1) / 26)
  }
  return col
}

export function getCellRange(start: string, end: string): string[] {
  const startCoord = parseCellCoordinate(start)
  const endCoord = parseCellCoordinate(end)

  if (!startCoord.col || !endCoord.col) return []

  const startColNum = colToNumber(startCoord.col)
  const endColNum = colToNumber(endCoord.col)
  const startRowNum = startCoord.row
  const endRowNum = endCoord.row

  const minCol = Math.min(startColNum, endColNum)
  const maxCol = Math.max(startColNum, endColNum)
  const minRow = Math.min(startRowNum, endRowNum)
  const maxRow = Math.max(startRowNum, endRowNum)

  const range: string[] = []
  for (let c = minCol; c <= maxCol; c++) {
    const colName = numberToCol(c)
    for (let r = minRow; r <= maxRow; r++) {
      range.push(`${colName}${r}`)
    }
  }
  return range
}

export function evaluateCell(
  cellId: string,
  cells: Record<string, string>,
  visited = new Set<string>()
): string {
  const value = cells[cellId] || ''
  if (!value.startsWith('=')) {
    return value
  }

  if (visited.has(cellId)) {
    return '#REF!'
  }

  visited.add(cellId)
  try {
    const result = evaluateFormula(value, cells, visited)
    visited.delete(cellId)
    return result
  } catch {
    visited.delete(cellId)
    return '#VALUE!'
  }
}

export function evaluateFormula(
  formula: string,
  cells: Record<string, string>,
  visited = new Set<string>()
): string {
  const rawExpression = formula.slice(1).trim()

  const sumMatch = rawExpression.match(/^SUM\(([A-Z0-9]+):([A-Z0-9]+)\)$/i)
  if (sumMatch) {
    const [, start, end] = sumMatch
    const range = getCellRange(start, end)
    let sum = 0
    for (const cell of range) {
      const val = parseFloat(evaluateCell(cell, cells, visited))
      if (!isNaN(val)) {
        sum += val
      }
    }
    return sum.toString()
  }

  const avgMatch = rawExpression.match(/^AVERAGE\(([A-Z0-9]+):([A-Z0-9]+)\)$/i)
  if (avgMatch) {
    const [, start, end] = avgMatch
    const range = getCellRange(start, end)
    let sum = 0
    let count = 0
    for (const cell of range) {
      const val = parseFloat(evaluateCell(cell, cells, visited))
      if (!isNaN(val)) {
        sum += val
        count++
      }
    }
    return count > 0 ? (sum / count).toString() : '0'
  }

  const opMatch = rawExpression.match(/^([A-Z]+[0-9]+|\d+(?:\.\d+)?)\s*([\+\-\*\/])\s*([A-Z]+[0-9]+|\d+(?:\.\d+)?)$/i)
  if (opMatch) {
    const [, operand1, operator, operand2] = opMatch

    const resolveOperand = (op: string): number => {
      if (/^[A-Z]+[0-9]+$/i.test(op)) {
        const val = parseFloat(evaluateCell(op.toUpperCase(), cells, visited))
        return isNaN(val) ? 0 : val
      }
      return parseFloat(op)
    }

    const val1 = resolveOperand(operand1)
    const val2 = resolveOperand(operand2)

    switch (operator) {
      case '+':
        return (val1 + val2).toString()
      case '-':
        return (val1 - val2).toString()
      case '*':
        return (val1 * val2).toString()
      case '/':
        return val2 !== 0 ? (val1 / val2).toString() : '#DIV/0!'
      default:
        return '#VALUE!'
    }
  }

  if (/^[A-Z]+[0-9]+$/i.test(rawExpression)) {
    return evaluateCell(rawExpression.toUpperCase(), cells, visited)
  }

  const numVal = parseFloat(rawExpression)
  if (!isNaN(numVal)) {
    return numVal.toString()
  }

  return rawExpression
}
