import React, { useState, useEffect, useRef } from 'react'
import { evaluateCell } from '../utils/formulaParser'

type SpreadsheetCellProps = {
  cellId: string
  isActive: boolean
  isSelected: boolean
  isEditing: boolean
  rawValue: string
  computedValue: string
  onCellClick: (cellId: string, shiftKey: boolean) => void
  onCellDoubleClick: (cellId: string) => void
  onSave: (cellId: string, value: string) => void
  onCancel: () => void
  onContextMenu: (e: React.MouseEvent, type: 'cell', id: string) => void
}

function SpreadsheetCell({
  cellId,
  isActive,
  isSelected,
  isEditing,
  rawValue,
  computedValue,
  onCellClick,
  onCellDoubleClick,
  onSave,
  onCancel,
  onContextMenu,
}: SpreadsheetCellProps) {
  const [tempValue, setTempValue] = useState(rawValue)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing) {
      setTempValue(rawValue)
    }
  }, [isEditing, rawValue])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSave(cellId, tempValue)
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  const handleBlur = () => {
    onSave(cellId, tempValue)
  }

  const classes = [
    isSelected ? 'selected' : '',
    isActive ? 'active' : '',
  ].filter(Boolean).join(' ')

  return (
    <td
      className={classes}
      onClick={(e) => onCellClick(cellId, e.shiftKey)}
      onDoubleClick={() => onCellDoubleClick(cellId)}
      onContextMenu={(e) => onContextMenu(e, 'cell', cellId)}
      data-testid={`cell-${cellId}`}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
      ) : (
        computedValue
      )}
    </td>
  )
}

type SpreadsheetRowProps = {
  row: number
  columns: string[]
  activeCell: string
  selectedRange: string[]
  editingCell: string | null
  cells: Record<string, string>
  rowHeight: number
  onCellClick: (cellId: string, shiftKey: boolean) => void
  onCellDoubleClick: (cellId: string) => void
  onCellSave: (cellId: string, value: string) => void
  onCellCancel: () => void
  onRowResizeStart: (row: number, e: React.MouseEvent) => void
  onContextMenu: (e: React.MouseEvent, type: 'row' | 'cell', id: string) => void
}

export function SpreadsheetRow({
  row,
  columns,
  activeCell,
  selectedRange,
  editingCell,
  cells,
  rowHeight,
  onCellClick,
  onCellDoubleClick,
  onCellSave,
  onCellCancel,
  onRowResizeStart,
  onContextMenu,
}: SpreadsheetRowProps) {
  return (
    <tr style={{ height: rowHeight }}>
      <th
        scope="row"
        style={{ position: 'relative', width: 50, textAlign: 'center' }}
        onContextMenu={(e) => onContextMenu(e, 'row', row.toString())}
      >
        {row}
        <div
          className="row-resizer"
          onMouseDown={(e) => onRowResizeStart(row, e)}
        />
      </th>
      {columns.map((column) => {
        const cellId = `${column}${row}`
        const isActive = activeCell === cellId
        const isSelected = selectedRange.includes(cellId)
        const isEditing = editingCell === cellId
        const rawValue = cells[cellId] || ''
        const computedValue = evaluateCell(cellId, cells)

        return (
          <SpreadsheetCell
            key={cellId}
            cellId={cellId}
            isActive={isActive}
            isSelected={isSelected}
            isEditing={isEditing}
            rawValue={rawValue}
            computedValue={computedValue}
            onCellClick={onCellClick}
            onCellDoubleClick={onCellDoubleClick}
            onSave={onCellSave}
            onCancel={onCellCancel}
            onContextMenu={onContextMenu}
          />
        )
      })}
    </tr>
  )
}
