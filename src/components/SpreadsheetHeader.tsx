type SpreadsheetHeaderProps = {
  columns: string[]
}

export function SpreadsheetHeader({ columns }: SpreadsheetHeaderProps) {
  return (
    <thead>
      <tr>
        <th></th>
        {columns.map((column) => (
          <th key={column} scope="col">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  )
}
