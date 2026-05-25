import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App Integration', () => {
  it('renders dashboard with documents and switches screens', () => {
    render(<App />)

    const docLink = screen.getByText('Моя первая таблица')
    expect(docLink).toBeInTheDocument()

    fireEvent.click(docLink)

    const backButton = screen.getByRole('button', { name: 'Назад' })
    expect(backButton).toBeInTheDocument()

    const cellA1 = screen.getByTestId('cell-A1')
    expect(cellA1).toBeInTheDocument()

    fireEvent.click(backButton)

    const createButton = screen.getByRole('button', { name: 'Создать документ' })
    expect(createButton).toBeInTheDocument()
  })

  it('performs inline editing in spreadsheet', () => {
    render(<App />)

    const docLink = screen.getByText('Моя первая таблица')
    fireEvent.click(docLink)

    const cellA1 = screen.getByTestId('cell-A1')

    fireEvent.doubleClick(cellA1)
    const input = cellA1.querySelector('input')!
    expect(input).toBeInTheDocument()
    
    fireEvent.change(input, { target: { value: '99' } })
    fireEvent.blur(input)

    expect(screen.getByText('99')).toBeInTheDocument()
  })
})
