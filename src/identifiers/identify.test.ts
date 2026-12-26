import { expect, test } from 'vitest'
import { identify } from './identify'

test.each([
  ['complete', 'L17110MH1973PLC019786'],
  ['one character short', 'L17110MH1973PLC01978'],
  ['cut off early', 'U72900'],
  ['missing its first letter', '17110MH1973PLC019786'],
  ['wrong first letter', 'X17110MH1973PLC019786'],
  ['spaced out', 'L17110 MH 1973 PLC 019786'],
  ['containing a Cyrillic М', 'L17110МH1973PLC019786'],
])('recognises a CIN: %s', (_, value) => {
  expect(identify(value)).toBe('CIN')
})

test.each([
  ['complete', 'AAA-1234'],
  ['one digit short', 'AAA-123'],
  ['one letter short', 'AA-1234'],
  ['digit among the letters', 'AA1-1234'],
  ['starting like a CIN', 'U12-1234'],
  ['space for a hyphen', 'AAA 1234'],
  ['en dash for a hyphen', 'AAA–1234'],
])('recognises an LLPIN: %s', (_, value) => {
  expect(identify(value)).toBe('LLPIN')
})

test.each([
  ['a word', 'HELLO'],
  ['a hyphenated word', 'ABC-DEFG'],
  ['a company name', 'RELIANCE INDUSTRIES LIMITED'],
  ['a PAN', 'ABCDE1234F'],
  ['a GSTIN', '27ABCDE1234F1Z5'],
  ['a foreign company number', 'F01234'],
  ['a phone number', '9876543210'],
  ['only symbols', '---'],
])('does not guess for %s', (_, value) => {
  expect(identify(value)).toBeNull()
})
