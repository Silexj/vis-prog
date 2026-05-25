import { describe, expect, it } from 'vitest'
import { escapeCsvValue, parseCsvLine, importCsv } from './csvJsonHelper'

describe('csvJsonHelper', () => {
  describe('escapeCsvValue', () => {
    it('escapes quotes and wraps values in quotes if they contain commas', () => {
      expect(escapeCsvValue('hello')).toBe('hello')
      expect(escapeCsvValue('hello, world')).toBe('"hello, world"')
      expect(escapeCsvValue('hello "world"')).toBe('"hello ""world"""')
    })
  })

  describe('parseCsvLine', () => {
    it('parses standard comma-separated values', () => {
      expect(parseCsvLine('a,b,c')).toEqual(['a', 'b', 'c'])
    })

    it('handles quoted commas and escaped quotes', () => {
      expect(parseCsvLine('a,"b,c",d')).toEqual(['a', 'b,c', 'd'])
      expect(parseCsvLine('a,"b ""c""",d')).toEqual(['a', 'b "c"', 'd'])
    })
  })

  describe('importCsv', () => {
    it('parses CSV content back into columns, rows, and cells', () => {
      const csv = `,A,B\n1,10,20\n2,30,40`
      const result = importCsv(csv)
      expect(result.columns).toEqual(['A', 'B'])
      expect(result.rows).toEqual([1, 2])
      expect(result.cells).toEqual({
        A1: '10',
        B1: '20',
        A2: '30',
        B2: '40',
      })
    })
  })
})
