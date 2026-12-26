import { describe, expect, test } from 'vitest'
import { COMPANY_TYPES } from './companyTypes'
import { decode } from './decode'
import { STATE_CODES } from './states'
import { validate } from './validate'

const warningCodes = (value: string) => decode('CIN', value).warnings.map((warning) => warning.code)

test('decodes the example in the brief', () => {
  expect(decode('CIN', 'L17110MH1973PLC019786')).toEqual({
    kind: 'CIN',
    listing: 'Listed',
    industryCode: '17110',
    state: { code: 'MH', name: 'Maharashtra' },
    year: 1973,
    companyType: { code: 'PLC', name: 'Public company' },
    registrationNumber: '019786',
    warnings: [],
  })
})

test('decodes FileSure’s own CIN', () => {
  expect(decode('CIN', 'U62013MH2023PTC411571')).toMatchObject({
    listing: 'Unlisted',
    state: { name: 'Maharashtra' },
    year: 2023,
    companyType: { name: 'Private company' },
    warnings: [],
  })
})

test('shows an ROC code as its state, with the office as a detail', () => {
  expect(decode('CIN', 'U28192MR2026PTC473804')).toMatchObject({
    state: { code: 'MR', name: 'Maharashtra', roc: 'ROC Mumbai-II' },
    warnings: [],
  })
})

test('covers not-for-profit companies licensed under either Act', () => {
  expect(decode('CIN', 'U74990MH2008NPL189067')).toMatchObject({
    companyType: { name: 'Not-for-profit company', note: expect.stringMatching(/Section 8.*Section 25/) },
  })
})

test('claims nothing about an LLPIN beyond what it is', () => {
  expect(decode('LLPIN', 'ACA-6027')).toEqual({ kind: 'LLPIN', warnings: [] })
})

test.each([
  ['unknown state', 'L17110ZZ1973PLC019786', ['unknown-state']],
  ['unknown company type', 'L17110MH1973XYZ019786', ['unknown-company-type']],
  ['company type with a disputed meaning', 'U65910MH1995FLC019786', ['disputed-company-type']],
  ['listed private company', 'L01631KA2010PTC096843', ['listed-private']],
  ['listed one-person company', 'L01631KA2015OPC096843', ['listed-private']],
  ['year before 1850', 'U17110MH1849PLC019786', ['old-year']],
  ['year 1850', 'U17110MH1850PLC019786', []],
  ['registration number of zeros', 'U17110MH1973PLC000000', ['zero-number']],
  ['several at once', 'L17110ZZ0001XYZ000000', ['unknown-state', 'old-year', 'unknown-company-type', 'zero-number']],
])('warns about: %s', (_, value, expected) => {
  expect(warningCodes(value)).toEqual(expected)
})

test('leaves the name out when a code is unknown', () => {
  expect(decode('CIN', 'L17110ZZ1973XYZ019786')).toMatchObject({ state: { code: 'ZZ' }, companyType: { code: 'XYZ' } })
  expect(decode('CIN', 'L17110ZZ1973XYZ019786')).not.toHaveProperty('state.name')
})

test('warns about an LLPIN number of zeros', () => {
  expect(decode('LLPIN', 'AAA-0000').warnings.map((warning) => warning.code)).toEqual(['zero-number'])
})

describe.each([
  ['state', STATE_CODES, 6, 8],
  ['company type', COMPANY_TYPES, 12, 15],
] as const)('the %s table', (_, table, start, end) => {
  test.each(Object.entries(table))('%s has evidence that supports it', (code, entry) => {
    expect(code).toHaveLength(end - start)
    // One guide alone is not enough: it needs a second guide or a real CIN.
    expect(entry!.guides.length + (entry!.example ? 1 : 0)).toBeGreaterThanOrEqual(2)
    if (entry!.example) {
      expect(validate(entry!.example.cin, 2026)).toEqual({ valid: true, kind: 'CIN' })
      expect(entry!.example.cin.slice(start, end)).toBe(code)
    }
  })
})
