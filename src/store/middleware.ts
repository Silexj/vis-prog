import type { Middleware } from '@reduxjs/toolkit'
import {
  updateCell,
  insertRowAction,
  deleteRowAction,
  insertColumnAction,
  deleteColumnAction,
} from './spreadsheetSlice'
import { saveDocumentThunk } from './documentsSlice'
import { setIsDirty } from './uiSlice'

let debounceTimer: any = null

export const autosaveMiddleware: Middleware = (store) => (next) => (action: any) => {
  const result = next(action)

  const isModifyAction =
    updateCell.match(action) ||
    insertRowAction.match(action) ||
    deleteRowAction.match(action) ||
    insertColumnAction.match(action) ||
    deleteColumnAction.match(action)

  if (isModifyAction) {
    store.dispatch(setIsDirty(true))
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    debounceTimer = setTimeout(() => {
      const state = store.getState() as any
      const docId = state.documents.activeDocumentId
      if (docId) {
        store.dispatch(saveDocumentThunk() as any)
      }
    }, 500)
  }

  return result
}
