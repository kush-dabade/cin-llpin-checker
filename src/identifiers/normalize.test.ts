import { expect, test } from 'vitest'
import { normalizeLine } from './normalize'

test.each([
  ['lowercase', 'l17110mh1973plc019786', 'L17110MH1973PLC019786'],
  ['outer spaces, tabs and carriage returns', ' \tL17110MH1973PLC019786 \r', 'L17110MH1973PLC019786'],
  ['outer non-breaking and zero-width spaces', '\u00a0\u200bACA-6027\u200b\ufeff', 'ACA-6027'],
  ['a blank line', '   ', ''],
])('cleans up %s', (_, raw, value) => {
  expect(normalizeLine(raw)).toEqual({ raw, value, hyphenAdded: false })
})

test('adds a missing LLPIN hyphen and says so', () => {
  expect(normalizeLine('aaa1234')).toEqual({ raw: 'aaa1234', value: 'AAA-1234', hyphenAdded: true })
})

test.each([
  ['inner spaces', 'L17110 MH1973PLC019786'],
  ['trailing punctuation', 'L17110MH1973PLC019786,'],
  ['a letter O in place of a zero', 'L1711OMH1973PLC019786'],
  ['a space in place of an LLPIN hyphen', 'AAA 1234'],
  ['foreign letters that uppercase into English ones', 'ıß'],
])('leaves %s alone', (_, raw) => {
  expect(normalizeLine(raw).value).toBe(raw)
})
