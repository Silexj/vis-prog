import React, { useMemo, useState, useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { SpreadsheetHeader } from './SpreadsheetHeader'
import { SpreadsheetRow } from './SpreadsheetRow'
import {
  getCellRange,
  colToNumber,
  numberToCol,
  parseCellCoordinate,
} from '../utils/formulaParser'
import {
  setSpreadsheetData,
  updateCell,
  setActiveCell,
  setSelectedRange,
  setEditingCell,
  resizeColumn,
  resizeRow,
  insertRowAction,
  deleteRowAction,
  insertColumnAction,
  deleteColumnAction,
  undo,
  redo,
} from '../store/spreadsheetSlice'
import { fetchDocumentThunk, saveDocumentThunk } from '../store/documentsSlice'
import { setIsDirty } from '../store/uiSlice'
import { exportToCsv, exportToJson, importCsv } from '../utils/csvJsonHelper'

const DEFAULT_ROW_HEIGHT = 25
const DEFAULT_COL_WIDTH = 80
const VIEWPORT_HEIGHT = 500

type SpreadsheetProps = {
  documentId: string
  onBack: () => void
}

export function Spreadsheet({ documentId, onBack }: SpreadsheetProps) {
  const dispatch = useAppDispatch()

  const cells = useAppSelector((state) => state.spreadsheet.cells)
  const activeCell = useAppSelector((state) => state.spreadsheet.activeCell)
  const selectedRange = useAppSelector((state) => state.spreadsheet.selectedRange)
  const editingCell = useAppSelector((state) => state.spreadsheet.editingCell)
  const columns = useAppSelector((state) => state.spreadsheet.columns)
  const rows = useAppSelector((state) => state.spreadsheet.rows)
  const colWidths = useAppSelector((state) => state.spreadsheet.colWidths)
  const rowHeights = useAppSelector((state) => state.spreadsheet.rowHeights)
  const pastLength = useAppSelector((state) => state.spreadsheet.past.length)
  const futureLength = useAppSelector((state) => state.spreadsheet.future.length)

  const docName = useAppSelector((state) => state.documents.activeDocumentName)
  const saveStatus = useAppSelector((state) => state.ui.saveStatus)
  const isDirty = useAppSelector((state) => state.ui.isDirty)

  const [scrollTop, setScrollTop] = useState(0)
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    type: 'cell' | 'row' | 'col'
    id: string
  } | null>(null)

  const tableContainerRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    dispatch(fetchDocumentThunk(documentId))
  }, [documentId, dispatch])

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
        dispatch(saveDocumentThunk())
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        dispatch(undo())
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault()
        dispatch(redo())
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dispatch])

  useEffect(() => {
    const handleGlobalClick = () => {
      setContextMenu(null)
    }
    window.addEventListener('click', handleGlobalClick)
    return () => window.removeEventListener('click', handleGlobalClick)
  }, [])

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
    dispatch(setEditingCell(null))
    if (shiftKey && activeCell) {
      const range = getCellRange(activeCell, cellId)
      dispatch(setSelectedRange(range))
    } else {
      dispatch(setActiveCell(cellId))
      dispatch(setSelectedRange([cellId]))
    }
  }

  const handleCellDoubleClick = (cellId: string) => {
    dispatch(setEditingCell(cellId))
  }

  const handleCellSave = (cellId: string, value: string) => {
    dispatch(updateCell({ id: cellId, val: value }))
    dispatch(setEditingCell(null))
  }

  const handleCellCancel = () => {
    dispatch(setEditingCell(null))
  }

  const handleFormulaBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeCell) return
    dispatch(updateCell({ id: activeCell, val: e.target.value }))
  }

  const handleColResizeStart = (colName: string, e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = colWidths[colName] || DEFAULT_COL_WIDTH

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const diff = moveEvent.clientX - startX
      dispatch(resizeColumn({ col: colName, width: Math.max(40, startWidth + diff) }))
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
      dispatch(resizeRow({ row: rowNum, height: Math.max(15, startHeight + diff) }))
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

  const handleInsertRow = (above: boolean) => {
    if (!contextMenu) return
    const targetRow = parseInt(contextMenu.id, 10)
    dispatch(insertRowAction({ above, targetRow }))
    setContextMenu(null)
  }

  const handleDeleteRow = () => {
    if (!contextMenu) return
    const targetRow = parseInt(contextMenu.id, 10)
    dispatch(deleteRowAction(targetRow))
    setContextMenu(null)
  }

  const handleInsertColumn = (left: boolean) => {
    if (!contextMenu) return
    const targetCol = contextMenu.id
    dispatch(insertColumnAction({ left, targetCol }))
    setContextMenu(null)
  }

  const handleDeleteColumn = () => {
    if (!contextMenu) return
    const targetCol = contextMenu.id
    dispatch(deleteColumnAction(targetCol))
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
        dispatch(
          setSpreadsheetData({
            cells: parsed.cells,
            rowsCount: parsed.rows.length,
            columnsCount: parsed.columns.length,
          })
        )
        dispatch(setIsDirty(true))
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

        <button
          onClick={() => dispatch(undo())}
          disabled={pastLength === 0}
          className="btn"
          style={{ marginLeft: '10px' }}
        >
          Отменить
        </button>
        <button
          onClick={() => dispatch(redo())}
          disabled={futureLength === 0}
          className="btn"
        >
          Вернуть
        </button>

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
              <button onClick={() => handleInsertRow(true)}>Вставить строку сверху</button>
              <button onClick={() => handleInsertRow(false)}>Вставить строку снизу</button>
              <button onClick={handleDeleteRow}>Удалить строку</button>
            </>
          )}
          {contextMenu.type === 'col' && (
            <>
              <button onClick={() => handleInsertColumn(true)}>Вставить столбец слева</button>
              <button onClick={() => handleInsertColumn(false)}>Вставить столбец справа</button>
              <button onClick={handleDeleteColumn}>Удалить столбец</button>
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
