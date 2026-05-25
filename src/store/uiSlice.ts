import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface UiState {
  saveStatus: 'saved' | 'saving' | 'error'
  isDirty: boolean
  isCreateModalOpen: boolean
}

const initialState: UiState = {
  saveStatus: 'saved',
  isDirty: false,
  isCreateModalOpen: false,
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSaveStatus(state, action: PayloadAction<'saved' | 'saving' | 'error'>) {
      state.saveStatus = action.payload
    },
    setIsDirty(state, action: PayloadAction<boolean>) {
      state.isDirty = action.payload
    },
    setCreateModalOpen(state, action: PayloadAction<boolean>) {
      state.isCreateModalOpen = action.payload
    },
  },
})

export const { setSaveStatus, setIsDirty, setCreateModalOpen } = uiSlice.actions
export default uiSlice.reducer
