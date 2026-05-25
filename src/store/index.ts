import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import uiReducer from './uiSlice'
import documentsReducer from './documentsSlice'
import spreadsheetReducer from './spreadsheetSlice'
import { autosaveMiddleware } from './middleware'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    documents: documentsReducer,
    spreadsheet: spreadsheetReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(autosaveMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
