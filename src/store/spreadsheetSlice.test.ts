import { describe, expect, it } from 'vitest'
import spreadsheetReducer, {
  setSpreadsheetData,
  updateCell,
  undo,
  redo,
  resizeColumn,
  resizeRow,
  insertRowAction,
  deleteRowAction,
} from './spreadsheetSlice'

describe('spreadsheetSlice', () => {
  const initialState = {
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

  it('handles setSpreadsheetData', () => {
    const action = setSpreadsheetData({
      cells: { A1: '10' },
      rowsCount: 3,
      columnsCount: 2,
    })
    const state = spreadsheetReducer(initialState, action)
    expect(state.cells).toEqual({ A1: '10' })
    expect(state.rows).toEqual([1, 2, 3])
    expect(state.columns).toEqual(['A', 'B'])
  })

  it('handles updateCell, undo and redo', () => {
    const state1 = spreadsheetReducer(
      initialState,
      setSpreadsheetData({ cells: { A1: '10' }, rowsCount: 2, columnsCount: 2 })
    )

    const state2 = spreadsheetReducer(state1, updateCell({ id: 'A1', val: '20' }))
    expect(state2.cells.A1).toBe('20')
    expect(state2.past).toEqual([{ A1: '10' }])

    const state3 = spreadsheetReducer(state2, undo())
    expect(state3.cells.A1).toBe('10')
    expect(state3.future).toEqual([{ A1: '20' }])

    const state4 = spreadsheetReducer(state3, redo())
    expect(state4.cells.A1).toBe('20')
    expect(state4.past).toEqual([{ A1: '10' }])
  })

  it('handles resizes', () => {
    const state1 = spreadsheetReducer(initialState, resizeColumn({ col: 'A', width: 120 }))
    expect(state1.colWidths.A).toBe(120)

    const state2 = spreadsheetReducer(state1, resizeRow({ row: 5, height: 40 }))
    expect(state2.rowHeights[5]).toBe(40)
  })

  it('handles insertRowAction and shifts cell keys', () => {
    const state1 = spreadsheetReducer(
      initialState,
      setSpreadsheetData({ cells: { A2: 'hello', A3: 'world' }, rowsCount: 5, columnsCount: 2 })
    )

    const state2 = spreadsheetReducer(state1, insertRowAction({ above: true, targetRow: 2 }))
    expect(state2.cells.A2).toBeUndefined()
    expect(state2.cells.A3).toBe('hello')
    expect(state2.cells.A4).toBe('world')
  })

  it('handles deleteRowAction and shifts cell keys', () => {
    const state1 = spreadsheetReducer(
      initialState,
      setSpreadsheetData({ cells: { A2: 'hello', A3: 'world' }, rowsCount: 5, columnsCount: 2 })
    )

    const state2 = spreadsheetReducer(state1, deleteRowAction(2))
    expect(state2.cells.A2).toBe('world')
    expect(state2.cells.A3).toBeUndefined()
  })
})
