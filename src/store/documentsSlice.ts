import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { documentService } from '../services/documentService'
import type { DocumentData } from '../services/documentService'
import { setSpreadsheetData } from './spreadsheetSlice'
import { setSaveStatus, setIsDirty } from './uiSlice'

interface DocumentsState {
  list: DocumentData[]
  activeDocumentId: string | null
  activeDocumentName: string
}

const initialState: DocumentsState = {
  list: [],
  activeDocumentId: null,
  activeDocumentName: '',
}

export const fetchDocumentsThunk = createAsyncThunk(
  'documents/fetchList',
  async () => {
    return documentService.getDocuments()
  }
)

export const fetchDocumentThunk = createAsyncThunk(
  'documents/fetchOne',
  async (id: string, { dispatch }) => {
    const doc = documentService.getDocument(id)
    if (doc) {
      dispatch(setSpreadsheetData({
        cells: doc.cells,
        rowsCount: doc.rowsCount,
        columnsCount: doc.columnsCount,
      }))
      return doc
    }
    throw new Error('Document not found')
  }
)

export const saveDocumentThunk = createAsyncThunk(
  'documents/save',
  async (_, { getState, dispatch }) => {
    const state = getState() as any
    const docId = state.documents.activeDocumentId
    if (!docId) return

    dispatch(setSaveStatus('saving'))
    try {
      const cells = state.spreadsheet.cells
      const rowsCount = state.spreadsheet.rows.length
      const columnsCount = state.spreadsheet.columns.length

      const updated = documentService.updateDocument(docId, {
        cells,
        rowsCount,
        columnsCount,
      })
      dispatch(setSaveStatus('saved'))
      dispatch(setIsDirty(false))
      return updated
    } catch (err) {
      dispatch(setSaveStatus('error'))
      throw err
    }
  }
)

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    setActiveDocumentId(state, action: PayloadAction<string | null>) {
      state.activeDocumentId = action.payload
      if (!action.payload) {
        state.activeDocumentName = ''
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDocumentsThunk.fulfilled, (state, action) => {
      state.list = action.payload
    })
    builder.addCase(fetchDocumentThunk.fulfilled, (state, action) => {
      state.activeDocumentId = action.payload.id
      state.activeDocumentName = action.payload.name
    })
  },
})

export const { setActiveDocumentId } = documentsSlice.actions
export default documentsSlice.reducer
