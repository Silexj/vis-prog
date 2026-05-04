import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders table', () => {
    render(<App />)

    expect(screen.getByText('Active cell: A1')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'A' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: '1' })).toBeInTheDocument()
  })

  it('changes active cell', () => {
    render(<App />)
    fireEvent.click(screen.getByTestId('cell-B2'))

    expect(screen.getByText('Active cell: B2')).toBeInTheDocument()
  })
})
