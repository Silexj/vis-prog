import React, { useMemo, useState, useEffect, useRef } from 'react'
import { SpreadsheetHeader } from './SpreadsheetHeader'
import { SpreadsheetRow } from './SpreadsheetRow'
import {
  getCellRange,
  colToNumber,
  numberToCol,
  parseCellCoordinate,
} from '../utils/formulaParser'
import { documentService } from '../services/documentService'
import { exportToCsv, exportToJson, importCsv } from '../utils/csvJsonHelper'

const DEFAULT_ROW_HEIGHT = 25
const DEFAULT_COL_WIDTH = 80
const VIEWPORT_HEIGHT = 500

type SpreadsheetProps = {
  documentId: string
  onBack: () => void
}

export function Spreadsheet({ documentId, onBack }: SpreadsheetProps) {
  const [cells, setCells] = useState<Record<string, string>>({})
  const [activeCell, setActiveCell] = useState('A1')
  const [selectedRange, setSelectedRange] = useState<string[]>(['A1'])
  const [editingCell, setEditingCell] = useState<string | null>(null)

  const [columns, setColumns] = useState<string[]>([])
  const [rows, setRows] = useState<number[]>([])

  const [colWidths, setColWidths] = useState<Record<string, number>>({})
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({})

  const [scrollTop, setScrollTop] = useState(0)
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    type: 'cell' | 'row' | 'col'
    id: string
  } | null>(null)

  const [docName, setDocName] = useState('')
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved')
  const [isDirty, setIsDirty] = useState(false)

  const tableContainerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const debounceTimerRef = useRef<any>(null)

  useEffect(() => {
    const doc = documentService.getDocument(documentId)
    if (doc) {
      setDocName(doc.name)
      setCells(doc.cells)
      setRows(Array.from({ length: doc.rowsCount }, (_, i) => i + 1))
      setColumns(Array.from({ length: doc.columnsCount }, (_, i) => numberToCol(i + 1)))
      setIsDirty(false)
      setSaveStatus('saved')
    }
  }, [documentId])

  useEffect(() => {
    if (isDirty) {
      setSaveStatus('saving')
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      debounceTimerRef.current = setTimeout(() => {
        saveDocumentData()
      }, 500)
    }
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [cells, rows, columns, isDirty])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current)
        }
        saveDocumentData()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cells, rows, columns, isDirty])

  useEffect(() => {
    const handleGlobalClick = () => {
      setContextMenu(null)
    }
    window.addEventListener('click', handleGlobalClick)
    return () => window.removeEventListener('click', handleGlobalClick)
  }, [])

  const saveDocumentData = () => {
    try {
      setSaveStatus('saving')
      documentService.updateDocument(documentId, {
        cells,
        rowsCount: rows.length,
        columnsCount: columns.length,
      })
      setSaveStatus('saved')
      setIsDirty(false)
    } catch {
      setSaveStatus('error')
    }
  }

  const handleCellChange = (updater: (prev: Record<string, string>) => Record<string, string>) => {
    setCells(updater)
    setIsDirty(true)
  }

  const { startRowIndex, endRowIndex, offsetTop, offsetBottom } = useMemo(() => {
    if (rows.length === 0) {
      return { startRowIndex: 0, endRowIndex: 0, offsetTop: 0, offsetBottom: 0 }
    }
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
    handleCellChange((prev) => ({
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
    handleCellChange((prev) => ({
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
    setIsDirty(true)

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
    setIsDirty(true)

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
    setIsDirty(true)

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
    setIsDirty(true)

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

  const handleExportCsv = () => {
    exportToCsv(columns, rows, cells, docName)
  }

  const handleExportJson = () => {
    const docData = {
      name: docName,
      rowsCount: rows.length,
      columnsCount: columns.length,
      cells,
    }
    exportToJson(docData, docName)
  }

  const handleImportCsvClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      try {
        const parsed = importCsv(content)
        setColumns(parsed.columns)
        setRows(parsed.rows)
        setCells(parsed.cells)
        setIsDirty(true)
      } catch {
        alert('Ошибка при импорте CSV файла.')
      }
    }
    reader.readAsText(file)
  }

  const statusTexts = {
    saved: 'Сохранено',
    saving: 'Сохранение...',
    error: 'Ошибка сохранения',
  }

  return (
    <main>
      <div className="spreadsheet-actions-bar">
        <button onClick={onBack} className="btn">
          Назад
        </button>
        <h3 className="spreadsheet-title">{docName}</h3>
        <span className="save-status-label">
          Статус: {statusTexts[saveStatus]}
        </span>
        <button onClick={handleExportCsv} className="btn btn-right">
          Экспорт CSV
        </button>
        <button onClick={handleExportJson} className="btn">
          Экспорт JSON
        </button>
        <button onClick={handleImportCsvClick} className="btn">
          Импорт CSV
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".csv"
          style={{ display: 'none' }}
        />
      </div>

      <div className="formula-bar">
        <span style={{ fontWeight: 'bold' }}>{activeCell || ''}</span>
        <input
          type="text"
          value={activeCell ? cells[activeCell] || '' : ''}
          onChange={handleFormulaBarChange}
          placeholder="Ввести значение или формулу (начинается с =)"
        />
      </div>

      <div
        className="table-container"
        ref={tableContainerRef}
        onScroll={handleScroll}
        style={{ height: VIEWPORT_HEIGHT }}
      >
        {rows.length > 0 && columns.length > 0 ? (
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
        ) : (
          <p style={{ padding: '20px' }}>Таблица пуста</p>
        )}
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
