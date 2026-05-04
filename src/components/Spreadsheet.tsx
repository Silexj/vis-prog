import { useMemo, useState } from 'react'
import { SpreadsheetHeader } from './SpreadsheetHeader'
import { SpreadsheetRow } from './SpreadsheetRow'

export function Spreadsheet() {
  const [activeCell, setActiveCell] = useState('A1')

  const columns = useMemo(() => {
    return Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))
  }, [])

  const rows = useMemo(() => {
    return Array.from({ length: 100 }, (_, index) => index + 1)
  }, [])

  return (
    <main>
      <p>Active cell: {activeCell}</p>
      <table>
        <SpreadsheetHeader columns={columns} />
        <tbody>
          {rows.map((row) => (
            <SpreadsheetRow
              key={row}
              row={row}
              columns={columns}
              activeCell={activeCell}
              onCellClick={setActiveCell}
            />
          ))}
        </tbody>
      </table>
    </main>
  )
}
