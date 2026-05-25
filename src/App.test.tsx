import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { store } from './store'
import App from './App'

describe('App Integration', () => {
  it('renders dashboard and switches screens', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    )

    const docLink = await screen.findByText('Моя первая таблица')
    expect(docLink).toBeInTheDocument()

    fireEvent.click(docLink)

    const backButton = await screen.findByRole('button', { name: 'Назад' })
    expect(backButton).toBeInTheDocument()

    const cellA1 = await screen.findByTestId('cell-A1')
    expect(cellA1).toBeInTheDocument()

    fireEvent.click(backButton)

    const createButton = await screen.findByRole('button', { name: 'Создать документ' })
    expect(createButton).toBeInTheDocument()
  })

  it('performs inline editing and formula evaluation', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    )

    const docLink = await screen.findByText('Моя первая таблица')
    fireEvent.click(docLink)

    const cellA1 = await screen.findByTestId('cell-A1')
    const cellA2 = await screen.findByTestId('cell-A2')
    const cellA3 = await screen.findByTestId('cell-A3')

    fireEvent.doubleClick(cellA1)
    const inputA1 = cellA1.querySelector('input')!
    fireEvent.change(inputA1, { target: { value: '15' } })
    fireEvent.blur(inputA1)

    fireEvent.doubleClick(cellA2)
    const inputA2 = cellA2.querySelector('input')!
    fireEvent.change(inputA2, { target: { value: '25' } })
    fireEvent.blur(inputA2)

    fireEvent.doubleClick(cellA3)
    const inputA3 = cellA3.querySelector('input')!
    fireEvent.change(inputA3, { target: { value: '=SUM(A1:A2)' } })
    fireEvent.blur(inputA3)

    expect(screen.getByText('40')).toBeInTheDocument()
  })

  it('selects cell range with Shift key', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    )

    const docLink = await screen.findByText('Моя первая таблица')
    fireEvent.click(docLink)

    const cellA1 = await screen.findByTestId('cell-A1')
    const cellA2 = await screen.findByTestId('cell-A2')
    const cellA3 = await screen.findByTestId('cell-A3')

    fireEvent.click(cellA1)
    fireEvent.click(cellA3, { shiftKey: true })

    expect(cellA1).toHaveClass('selected')
    expect(cellA2).toHaveClass('selected')
    expect(cellA3).toHaveClass('selected')
  })

  it('supports Undo and Redo operations', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    )

    const docLink = await screen.findByText('Моя первая таблица')
    fireEvent.click(docLink)

    const cellB2 = await screen.findByTestId('cell-B2')

    fireEvent.doubleClick(cellB2)
    const input = cellB2.querySelector('input')!
    fireEvent.change(input, { target: { value: '100' } })
    fireEvent.blur(input)

    expect(screen.getByText('100')).toBeInTheDocument()

    const undoBtn = screen.getByRole('button', { name: 'Отменить' })
    const redoBtn = screen.getByRole('button', { name: 'Вернуть' })

    fireEvent.click(undoBtn)
    expect(screen.queryByText('100')).toBeNull()

    fireEvent.click(redoBtn)
    expect(screen.getByText('100')).toBeInTheDocument()
  })
})
