import React from 'react'

type SpreadsheetHeaderProps = {
  columns: string[]
  colWidths: Record<string, number>
  onColResizeStart: (col: string, e: React.MouseEvent) => void
  onContextMenu: (e: React.MouseEvent, type: 'col', id: string) => void
}

export function SpreadsheetHeader({
  columns,
  colWidths,
  onColResizeStart,
  onContextMenu,
}: SpreadsheetHeaderProps) {
  return (
    <thead>
      <tr>
        <th style={{ width: 50 }}></th>
        {columns.map((column) => {
          const width = colWidths[column] || 80
          return (
            <th
              key={column}
              scope="col"
              style={{ width, position: 'relative' }}
              onContextMenu={(e) => onContextMenu(e, 'col', column)}
            >
              {column}
              <div
                className="col-resizer"
                onMouseDown={(e) => onColResizeStart(column, e)}
              />
            </th>
          )
        })}
      </tr>
    </thead>
  )
}
