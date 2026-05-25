import { describe, expect, it } from 'vitest'
import { evaluateCell, getCellRange } from './formulaParser'

describe('formulaParser', () => {
  describe('getCellRange', () => {
    it('returns a range of cells', () => {
      expect(getCellRange('A1', 'A3')).toEqual(['A1', 'A2', 'A3'])
      expect(getCellRange('A1', 'B2')).toEqual(['A1', 'A2', 'B1', 'B2'])
    })
  })

  describe('evaluateCell', () => {
    it('returns plain string values as is', () => {
      const cells = { A1: 'hello' }
      expect(evaluateCell('A1', cells)).toBe('hello')
    })

    it('returns numbers as strings', () => {
      const cells = { A1: '42' }
      expect(evaluateCell('A1', cells)).toBe('42')
    })

    it('resolves cell references', () => {
      const cells = { A1: '42', B1: '=A1' }
      expect(evaluateCell('B1', cells)).toBe('42')
    })

    it('detects circular references', () => {
      const cells = { A1: '=B1', B1: '=A1' }
      expect(evaluateCell('A1', cells)).toBe('#REF!')
    })

    it('calculates SUM', () => {
      const cells = {
        A1: '10',
        A2: '20',
        A3: '30',
        B1: '=SUM(A1:A3)',
      }
      expect(evaluateCell('B1', cells)).toBe('60')
    })

    it('calculates AVERAGE', () => {
      const cells = {
        A1: '10',
        A2: '20',
        A3: '30',
        B1: '=AVERAGE(A1:A3)',
      }
      expect(evaluateCell('B1', cells)).toBe('20')
    })

    it('calculates simple arithmetic', () => {
      const cells = {
        A1: '10',
        B1: '5',
        C1: '=A1+B1',
        C2: '=A1*2',
        C3: '=A1-B1',
        C4: '=A1/B1',
      }
      expect(evaluateCell('C1', cells)).toBe('15')
      expect(evaluateCell('C2', cells)).toBe('20')
      expect(evaluateCell('C3', cells)).toBe('5')
      expect(evaluateCell('C4', cells)).toBe('2')
    })

    it('handles division by zero', () => {
      const cells = {
        A1: '10',
        B1: '0',
        C1: '=A1/B1',
      }
      expect(evaluateCell('C1', cells)).toBe('#DIV/0!')
    })
  })
})
