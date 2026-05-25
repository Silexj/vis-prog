import React, { useMemo, useState, useEffect, useRef } from 'react'
import { SpreadsheetHeader } from './SpreadsheetHeader'
import { SpreadsheetRow } from './SpreadsheetRow'
import {
  getCellRange,
  colToNumber,
  numberToCol,
  parseCellCoordinate,
} from '../utils/formulaParser'

const DEFAULT_ROW_HEIGHT = 25
const DEFAULT_COL_WIDTH = 80
const VIEWPORT_HEIGHT = 500

export function Spreadsheet() {
  const [cells, setCells] = useState<Record<string, string>>({})
  const [activeCell, setActiveCell] = useState('A1')
  const [selectedRange, setSelectedRange] = useState<string[]>(['A1'])
  const [editingCell, setEditingCell] = useState<string | null>(null)

  const [columns, setColumns] = useState<string[]>(() =>
    Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))
  )
  const [rows, setRows] = useState<number[]>(() =>
    Array.from({ length: 100 }, (_, index) => index + 1)
  )

  const [colWidths, setColWidths] = useState<Record<string, number>>({})
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({})

  const [scrollTop, setScrollTop] = useState(0)
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    type: 'cell' | 'row' | 'col'
    id: string
  } | null>(null)

  const tableContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleGlobalClick = () => {
      setContextMenu(null)
    }
    window.addEventListener('click', handleGlobalClick)
    return () => window.removeEventListener('click', handleGlobalClick)
  }, [])

  const { startRowIndex, endRowIndex, offsetTop, offsetBottom } = useMemo(() => {
    let currentY = 0
    let startIdx = 0
    let endIdx = rows.length
    let topSpacer = 0
    let bottomSpacer = 0

    for (let i = 0; i < rows.length; i++) {
      const rowNum = rows[i]
      const h = rowHeights[rowNum] || DEFAULT_ROW_HEIGHT
      if (currentY < scrollTop - 100) {
        startIdx = i
        topSpacer = currentY
      }
      currentY += h
      if (currentY > scrollTop + VIEWPORT_HEIGHT + 100 && endIdx === rows.length) {
        endIdx = i
      }
    }

    let totalHeight = 0
    rows.forEach((r) => {
      totalHeight += rowHeights[r] || DEFAULT_ROW_HEIGHT
    })
    bottomSpacer = Math.max(0, totalHeight - currentY)

    return {
      startRowIndex: startIdx,
      endRowIndex: endIdx,
      offsetTop: topSpacer,
      offsetBottom: bottomSpacer,
    }
  }, [rows, rowHeights, scrollTop])

  const visibleRows = useMemo(() => {
    return rows.slice(startRowIndex, endRowIndex)
  }, [rows, startRowIndex, endRowIndex])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }

  const handleCellClick = (cellId: string, shiftKey: boolean) => {
    setEditingCell(null)
    if (shiftKey && activeCell) {
      const range = getCellRange(activeCell, cellId)
      setSelectedRange(range)
    } else {
      setActiveCell(cellId)
      setSelectedRange([cellId])
    }
  }

  const handleCellDoubleClick = (cellId: string) => {
    setEditingCell(cellId)
  }

  const handleCellSave = (cellId: string, value: string) => {
    setCells((prev) => ({
      ...prev,
      [cellId]: value,
    }))
    setEditingCell(null)
  }

  const handleCellCancel = () => {
    setEditingCell(null)
  }

  const handleFormulaBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeCell) return
    const val = e.target.value
    setCells((prev) => ({
      ...prev,
      [activeCell]: val,
    }))
  }

  const handleColResizeStart = (colName: string, e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = colWidths[colName] || DEFAULT_COL_WIDTH

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const diff = moveEvent.clientX - startX
      setColWidths((prev) => ({
        ...prev,
        [colName]: Math.max(40, startWidth + diff),
      }))
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleRowResizeStart = (rowNum: number, e: React.MouseEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startHeight = rowHeights[rowNum] || DEFAULT_ROW_HEIGHT

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const diff = moveEvent.clientY - startY
      setRowHeights((prev) => ({
        ...prev,
        [rowNum]: Math.max(15, startHeight + diff),
      }))
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleContextMenu = (
    e: React.MouseEvent,
    type: 'cell' | 'row' | 'col',
    id: string
  ) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type,
      id,
    })
  }

  const insertRow = (above: boolean) => {
    if (!contextMenu) return
    const targetRow = parseInt(contextMenu.id, 10)
    const targetThreshold = above ? targetRow : targetRow + 1

    setRows((prev) => Array.from({ length: prev.length + 1 }, (_, i) => i + 1))

    setRowHeights((prev) => {
      const next: Record<number, number> = {}
      Object.entries(prev).forEach(([rStr, h]) => {
        const r = parseInt(rStr, 10)
        if (r >= targetThreshold) {
          next[r + 1] = h
        } else {
          next[r] = h
        }
      })
      return next
    })

    setCells((prev) => {
      const next: Record<string, string> = {}
      Object.entries(prev).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        if (row >= targetThreshold) {
          next[`${col}${row + 1}`] = val
        } else {
          next[cellId] = val
        }
      })
      return next
    })

    setContextMenu(null)
  }

  const deleteRow = () => {
    if (!contextMenu) return
    const targetRow = parseInt(contextMenu.id, 10)

    setRows((prev) => Array.from({ length: Math.max(0, prev.length - 1) }, (_, i) => i + 1))

    setRowHeights((prev) => {
      const next: Record<number, number> = {}
      Object.entries(prev).forEach(([rStr, h]) => {
        const r = parseInt(rStr, 10)
        if (r === targetRow) {
          // skip
        } else if (r > targetRow) {
          next[r - 1] = h
        } else {
          next[r] = h
        }
      })
      return next
    })

    setCells((prev) => {
      const next: Record<string, string> = {}
      Object.entries(prev).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        if (row === targetRow) {
          // skip
        } else if (row > targetRow) {
          next[`${col}${row - 1}`] = val
        } else {
          next[cellId] = val
        }
      })
      return next
    })

    setContextMenu(null)
  }

  const insertColumn = (left: boolean) => {
    if (!contextMenu) return
    const targetCol = contextMenu.id
    const targetColNum = colToNumber(targetCol)
    const targetThreshold = left ? targetColNum : targetColNum + 1

    setColumns((prev) => Array.from({ length: prev.length + 1 }, (_, i) => numberToCol(i + 1)))

    setColWidths((prev) => {
      const next: Record<string, number> = {}
      Object.entries(prev).forEach(([c, w]) => {
        const colNum = colToNumber(c)
        if (colNum >= targetThreshold) {
          next[numberToCol(colNum + 1)] = w
        } else {
          next[c] = w
        }
      })
      return next
    })

    setCells((prev) => {
      const next: Record<string, string> = {}
      Object.entries(prev).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        const colNum = colToNumber(col)
        if (colNum >= targetThreshold) {
          next[`${numberToCol(colNum + 1)}${row}`] = val
        } else {
          next[cellId] = val
        }
      })
      return next
    })

    setContextMenu(null)
  }

  const deleteColumn = () => {
    if (!contextMenu) return
    const targetCol = contextMenu.id
    const targetColNum = colToNumber(targetCol)

    setColumns((prev) => Array.from({ length: Math.max(0, prev.length - 1) }, (_, i) => numberToCol(i + 1)))

    setColWidths((prev) => {
      const next: Record<string, number> = {}
      Object.entries(prev).forEach(([c, w]) => {
        const colNum = colToNumber(c)
        if (colNum === targetColNum) {
          // skip
        } else if (colNum > targetColNum) {
          next[numberToCol(colNum - 1)] = w
        } else {
          next[c] = w
        }
      })
      return next
    })

    setCells((prev) => {
      const next: Record<string, string> = {}
      Object.entries(prev).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        const colNum = colToNumber(col)
        if (colNum === targetColNum) {
          // skip
        } else if (colNum > targetColNum) {
          next[`${numberToCol(colNum - 1)}${row}`] = val
        } else {
          next[cellId] = val
        }
      })
      return next
    })

    setContextMenu(null)
  }

  return (
    <main>
      <div className="formula-bar">
        <span style={{ fontWeight: 'bold' }}>{activeCell || ''}</span>
        <input
          type="text"
          value={activeCell ? cells[activeCell] || '' : ''}
          onChange={handleFormulaBarChange}
          placeholder="Значение или формула"
        />
      </div>

      <div
        className="table-container"
        ref={tableContainerRef}
        onScroll={handleScroll}
        style={{ height: VIEWPORT_HEIGHT }}
      >
        <table>
          <SpreadsheetHeader
            columns={columns}
            colWidths={colWidths}
            onColResizeStart={handleColResizeStart}
            onContextMenu={handleContextMenu}
          />
          <tbody>
            {offsetTop > 0 && (
              <tr style={{ height: offsetTop }}>
                <td colSpan={columns.length + 1} style={{ border: 'none' }} />
              </tr>
            )}

            {visibleRows.map((row) => (
              <SpreadsheetRow
                key={row}
                row={row}
                columns={columns}
                activeCell={activeCell}
                selectedRange={selectedRange}
                editingCell={editingCell}
                cells={cells}
                rowHeight={rowHeights[row] || DEFAULT_ROW_HEIGHT}
                onCellClick={handleCellClick}
                onCellDoubleClick={handleCellDoubleClick}
                onCellSave={handleCellSave}
                onCellCancel={handleCellCancel}
                onRowResizeStart={handleRowResizeStart}
                onContextMenu={handleContextMenu}
              />
            ))}

            {offsetBottom > 0 && (
              <tr style={{ height: offsetBottom }}>
                <td colSpan={columns.length + 1} style={{ border: 'none' }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {contextMenu && (
        <div
          className="context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.type === 'row' && (
            <>
              <button onClick={() => insertRow(true)}>Вставить строку сверху</button>
              <button onClick={() => insertRow(false)}>Вставить строку снизу</button>
              <button onClick={deleteRow}>Удалить строку</button>
            </>
          )}
          {contextMenu.type === 'col' && (
            <>
              <button onClick={() => insertColumn(true)}>Вставить столбец слева</button>
              <button onClick={() => insertColumn(false)}>Вставить столбец справа</button>
              <button onClick={deleteColumn}>Удалить столбец</button>
            </>
          )}
          {contextMenu.type === 'cell' && (
            <>
              <button
                onClick={() => {
                  const { row } = parseCellCoordinate(contextMenu.id)
                  setContextMenu({ ...contextMenu, type: 'row', id: row.toString() })
                }}
              >
                Действия со строкой
              </button>
              <button
                onClick={() => {
                  const { col } = parseCellCoordinate(contextMenu.id)
                  setContextMenu({ ...contextMenu, type: 'col', id: col })
                }}
              >
                Действия со столбцом
              </button>
            </>
          )}
        </div>
      )}
    </main>
  )
}
