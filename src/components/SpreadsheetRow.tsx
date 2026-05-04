type SpreadsheetRowProps = {
  row: number;
  columns: string[];
  activeCell: string;
  onCellClick: (cellId: string) => void;
};

export function SpreadsheetRow({
  row,
  columns,
  activeCell,
  onCellClick,
}: SpreadsheetRowProps) {
  return (
    <tr>
      <th scope="row">{row}</th>
      {columns.map((column) => {
        const cellId = `${column}${row}`;
        const isActive = activeCell === cellId;

        return (
          <td
            key={cellId}
            onClick={() => onCellClick(cellId)}
            aria-selected={isActive}
            data-testid={`cell-${cellId}`}
          >
            {isActive ? cellId : ""}
          </td>
        );
      })}
    </tr>
  );
}
