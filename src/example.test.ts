import { expect, test } from 'vitest'
import { EXAMPLE_LIST } from './example'
import { checkList } from './identifiers/checkList'

test('the example shows every kind of result', () => {
  const { lines, summary } = checkList(EXAMPLE_LIST, 2026)
  expect(summary).toEqual({ total: 7, valid: 5, invalid: 2, withWarnings: 1, duplicates: 0 })
  expect(lines.some((line) => line.valid && line.decoded.kind === 'LLPIN')).toBe(true)
})
