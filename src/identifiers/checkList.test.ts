import { expect, test } from 'vitest'
import { checkList, type CheckedLine } from './checkList'

const check = (...lines: string[]) => checkList(lines.join('\n'), 2026)
const duplicateOf = (line: CheckedLine) => (line.valid ? line.duplicateOf : undefined)

test.each(['', '   ', '\n\n \t\n'])('has nothing to report for blank input %j', (text) => {
  expect(checkList(text)).toEqual({
    lines: [],
    summary: { total: 0, valid: 0, invalid: 0, withWarnings: 0, duplicates: 0 },
  })
})

test('keeps line numbers from the text box when it skips blank lines', () => {
  const { lines } = check('', 'L17110MH1973PLC019786', '', '  ', 'AAA-1234')
  expect(lines.map(({ line }) => line)).toEqual([2, 5])
})

test.each([
  ['Windows', '\r\n'],
  ['Unix', '\n'],
  ['old Mac', '\r'],
])('understands %s line endings', (_, ending) => {
  const { lines } = checkList(['AAA-1234', 'hello', 'ACA-6027'].join(ending), 2026)
  expect(lines.map(({ line, valid }) => [line, valid])).toEqual([[1, true], [2, false], [3, true]])
})

test('points every repeat at the first appearance, however it was typed', () => {
  const { lines, summary } = check('AAA-1234', 'L17110MH1973PLC019786', 'aaa1234', ' l17110mh1973plc019786 ', 'AAA-1234')
  expect(lines.map(duplicateOf)).toEqual([undefined, undefined, 1, 2, 1])
  expect(summary).toMatchObject({ total: 5, valid: 5, duplicates: 3 })
})

test('does not call repeated invalid text a duplicate', () => {
  const { lines, summary } = check('hello', 'hello')
  expect(lines.map(duplicateOf)).toEqual([undefined, undefined])
  expect(summary).toMatchObject({ invalid: 2, duplicates: 0 })
})

test('counts a mixed list', () => {
  const { summary } = check(
    'L17110MH1973PLC019786',
    'L17110ZZ1973XYZ019786', // two warnings, but one line
    'l17110zz1973xyz019786', // a duplicate, which also has warnings
    'AAA-1234',
    '',
    'L17110MH1973PLC01978',
    'hello',
  )
  expect(summary).toEqual({ total: 6, valid: 4, invalid: 2, withWarnings: 2, duplicates: 1 })
})

test('passes on everything the page needs to explain a line', () => {
  const [added, invalid] = check('aaa1234', 'L17110MH1973PLC01978').lines
  expect(added).toMatchObject({ raw: 'aaa1234', value: 'AAA-1234', hyphenAdded: true, decoded: { kind: 'LLPIN' } })
  expect(invalid).toMatchObject({
    valid: false,
    likelyKind: 'CIN',
    errors: [{ code: 'length' }],
    hint: 'It looks like the registration number has 5 digits instead of 6.',
  })
})
