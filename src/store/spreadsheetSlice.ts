import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import {
  parseCellCoordinate,
  colToNumber,
  numberToCol,
} from '../utils/formulaParser'

interface SpreadsheetState {
  cells: Record<string, string>
  activeCell: string
  selectedRange: string[]
  editingCell: string | null
  columns: string[]
  rows: number[]
  colWidths: Record<string, number>
  rowHeights: Record<number, number>
  past: Record<string, string>[]
  future: Record<string, string>[]
}

const initialState: SpreadsheetState = {
  cells: {},
  activeCell: 'A1',
  selectedRange: ['A1'],
  editingCell: null,
  columns: [],
  rows: [],
  colWidths: {},
  rowHeights: {},
  past: [],
  future: [],
}

const spreadsheetSlice = createSlice({
  name: 'spreadsheet',
  initialState,
  reducers: {
    setSpreadsheetData(
      state,
      action: PayloadAction<{
        cells: Record<string, string>
        rowsCount: number
        columnsCount: number
      }>
    ) {
      state.cells = action.payload.cells
      state.rows = Array.from({ length: action.payload.rowsCount }, (_, i) => i + 1)
      state.columns = Array.from({ length: action.payload.columnsCount }, (_, i) => numberToCol(i + 1))
      state.activeCell = 'A1'
      state.selectedRange = ['A1']
      state.editingCell = null
      state.past = []
      state.future = []
    },
    updateCell(state, action: PayloadAction<{ id: string; val: string }>) {
      state.past.push({ ...state.cells })
      state.future = []
      state.cells[action.payload.id] = action.payload.val
    },
    undo(state) {
      if (state.past.length === 0) return
      const previous = state.past.pop()!
      state.future.push({ ...state.cells })
      state.cells = previous
    },
    redo(state) {
      if (state.future.length === 0) return
      const next = state.future.pop()!
      state.past.push({ ...state.cells })
      state.cells = next
    },
    setActiveCell(state, action: PayloadAction<string>) {
      state.activeCell = action.payload
    },
    setSelectedRange(state, action: PayloadAction<string[]>) {
      state.selectedRange = action.payload
    },
    setEditingCell(state, action: PayloadAction<string | null>) {
      state.editingCell = action.payload
    },
    resizeColumn(state, action: PayloadAction<{ col: string; width: number }>) {
      state.colWidths[action.payload.col] = action.payload.width
    },
    resizeRow(state, action: PayloadAction<{ row: number; height: number }>) {
      state.rowHeights[action.payload.row] = action.payload.height
    },
    insertRowAction(state, action: PayloadAction<{ above: boolean; targetRow: number }>) {
      state.past.push({ ...state.cells })
      state.future = []

      const { above, targetRow } = action.payload
      const targetThreshold = above ? targetRow : targetRow + 1

      state.rows = Array.from({ length: state.rows.length + 1 }, (_, i) => i + 1)

      const nextHeights: Record<number, number> = {}
      Object.entries(state.rowHeights).forEach(([rStr, h]) => {
        const r = parseInt(rStr, 10)
        if (r >= targetThreshold) {
          nextHeights[r + 1] = h
        } else {
          nextHeights[r] = h
        }
      })
      state.rowHeights = nextHeights

      const nextCells: Record<string, string> = {}
      Object.entries(state.cells).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        if (row >= targetThreshold) {
          nextCells[`${col}${row + 1}`] = val
        } else {
          nextCells[cellId] = val
        }
      })
      state.cells = nextCells
    },
    deleteRowAction(state, action: PayloadAction<number>) {
      state.past.push({ ...state.cells })
      state.future = []

      const targetRow = action.payload
      state.rows = Array.from({ length: Math.max(0, state.rows.length - 1) }, (_, i) => i + 1)

      const nextHeights: Record<number, number> = {}
      Object.entries(state.rowHeights).forEach(([rStr, h]) => {
        const r = parseInt(rStr, 10)
        if (r === targetRow) {
          // skip
        } else if (r > targetRow) {
          nextHeights[r - 1] = h
        } else {
          nextHeights[r] = h
        }
      })
      state.rowHeights = nextHeights

      const nextCells: Record<string, string> = {}
      Object.entries(state.cells).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        if (row === targetRow) {
          // skip
        } else if (row > targetRow) {
          nextCells[`${col}${row - 1}`] = val
        } else {
          nextCells[cellId] = val
        }
      })
      state.cells = nextCells
    },
    insertColumnAction(state, action: PayloadAction<{ left: boolean; targetCol: string }>) {
      state.past.push({ ...state.cells })
      state.future = []

      const { left, targetCol } = action.payload
      const targetColNum = colToNumber(targetCol)
      const targetThreshold = left ? targetColNum : targetColNum + 1

      state.columns = Array.from({ length: state.columns.length + 1 }, (_, i) => numberToCol(i + 1))

      const nextWidths: Record<string, number> = {}
      Object.entries(state.colWidths).forEach(([c, w]) => {
        const colNum = colToNumber(c)
        if (colNum >= targetThreshold) {
          nextWidths[numberToCol(colNum + 1)] = w
        } else {
          nextWidths[c] = w
        }
      })
      state.colWidths = nextWidths

      const nextCells: Record<string, string> = {}
      Object.entries(state.cells).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        const colNum = colToNumber(col)
        if (colNum >= targetThreshold) {
          nextCells[`${numberToCol(colNum + 1)}${row}`] = val
        } else {
          nextCells[cellId] = val
        }
      })
      state.cells = nextCells
    },
    deleteColumnAction(state, action: PayloadAction<string>) {
      state.past.push({ ...state.cells })
      state.future = []

      const targetCol = action.payload
      const targetColNum = colToNumber(targetCol)

      state.columns = Array.from({ length: Math.max(0, state.columns.length - 1) }, (_, i) => numberToCol(i + 1))

      const nextWidths: Record<string, number> = {}
      Object.entries(state.colWidths).forEach(([c, w]) => {
        const colNum = colToNumber(c)
        if (colNum === targetColNum) {
          // skip
        } else if (colNum > targetColNum) {
          nextWidths[numberToCol(colNum - 1)] = w
        } else {
          nextWidths[c] = w
        }
      })
      state.colWidths = nextWidths

      const nextCells: Record<string, string> = {}
      Object.entries(state.cells).forEach(([cellId, val]) => {
        const { col, row } = parseCellCoordinate(cellId)
        const colNum = colToNumber(col)
        if (colNum === targetColNum) {
          // skip
        } else if (colNum > targetColNum) {
          nextCells[`${numberToCol(colNum - 1)}${row}`] = val
        } else {
          nextCells[cellId] = val
        }
      })
      state.cells = nextCells
    },
  },
})

export const {
  setSpreadsheetData,
  updateCell,
  undo,
  redo,
  setActiveCell,
  setSelectedRange,
  setEditingCell,
  resizeColumn,
  resizeRow,
  insertRowAction,
  deleteRowAction,
  insertColumnAction,
  deleteColumnAction,
} = spreadsheetSlice.actions

export default spreadsheetSlice.reducer
