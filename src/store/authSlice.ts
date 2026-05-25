import { createSlice } from '@reduxjs/toolkit'

interface AuthState {
  userId: string
  user: {
    name: string
    email: string
  } | null
}

const initialState: AuthState = {
  userId: 'mock-user-id',
  user: {
    name: 'Иван Иванов',
    email: 'ivan@example.com',
  },
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
})

export default authSlice.reducer
