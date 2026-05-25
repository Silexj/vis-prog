import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App / Spreadsheet', () => {
  it('renders active cell and grid headers', () => {
    render(<App />)

    expect(screen.getByRole('columnheader', { name: 'A' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: '1' })).toBeInTheDocument()
  })

  it('selects active cell on click', () => {
    render(<App />)
    const cellB2 = screen.getByTestId('cell-B2')
    fireEvent.click(cellB2)

    expect(screen.getByText('B2')).toBeInTheDocument()
  })

  it('enters editing mode on double click, saves value on blur', () => {
    render(<App />)
    const cellA1 = screen.getByTestId('cell-A1')

    fireEvent.doubleClick(cellA1)
    
    const input = cellA1.querySelector('input')!
    expect(input).toBeInTheDocument()
    
    fireEvent.change(input, { target: { value: '42' } })
    fireEvent.blur(input)

    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('evaluates formula and displays calculated value', () => {
    render(<App />)
    const cellA1 = screen.getByTestId('cell-A1')
    const cellA2 = screen.getByTestId('cell-A2')
    const cellA3 = screen.getByTestId('cell-A3')

    fireEvent.doubleClick(cellA1)
    const inputA1 = cellA1.querySelector('input')!
    fireEvent.change(inputA1, { target: { value: '10' } })
    fireEvent.blur(inputA1)

    fireEvent.doubleClick(cellA2)
    const inputA2 = cellA2.querySelector('input')!
    fireEvent.change(inputA2, { target: { value: '20' } })
    fireEvent.blur(inputA2)

    fireEvent.doubleClick(cellA3)
    const inputA3 = cellA3.querySelector('input')!
    fireEvent.change(inputA3, { target: { value: '=SUM(A1:A2)' } })
    fireEvent.blur(inputA3)

    expect(screen.getByText('30')).toBeInTheDocument()
  })

  it('selects range of cells with Shift key', () => {
    render(<App />)
    const cellA1 = screen.getByTestId('cell-A1')
    const cellA3 = screen.getByTestId('cell-A3')

    fireEvent.click(cellA1)

    fireEvent.click(cellA3, { shiftKey: true })

    expect(cellA1).toHaveClass('selected')
    expect(screen.getByTestId('cell-A2')).toHaveClass('selected')
    expect(cellA3).toHaveClass('selected')
  })
})
