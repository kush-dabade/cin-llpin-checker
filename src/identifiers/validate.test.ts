import { describe, expect, test } from 'vitest'
import { normalizeLine } from './normalize'
import { currentYearInIndia, validate } from './validate'

const YEAR = 2026
const messages = (value: string) => {
  const result = validate(value, YEAR)
  return result.valid ? [] : result.errors.map((error) => error.message)
}

describe('valid identifiers', () => {
  test.each([
    ['the example in the brief', 'L17110MH1973PLC019786'],
    ['FileSure’s own CIN', 'U62013MH2023PTC411571'],
    ['a 2026 ROC code', 'U28192MR2026PTC473804'],
    ['the old Odisha code', 'U72200OR2022PTC039432'],
    ['the new Odisha code', 'U10799OD2023PTC041907'],
    ['an unknown state code', 'L17110ZZ1973PLC019786'],
    ['an unknown company type', 'L17110MH1973XYZ019786'],
    ['a listed private company', 'L01631KA2010PTC096843'],
    ['an unusually old year', 'U17110MH0001PLC019786'],
    ['the current year', 'U17110MH2026PLC019786'],
  ])('accepts %s', (_, value) => {
    expect(validate(value, YEAR)).toEqual({ valid: true, kind: 'CIN' })
  })

  test.each(['AAA-1234', 'ACA-6027'])('accepts the LLPIN %s', (value) => {
    expect(validate(value, YEAR)).toEqual({ valid: true, kind: 'LLPIN' })
  })
})

describe('invalid CINs', () => {
  test.each([
    ['too short', 'L17110MH1973PLC01978', [
      'A CIN has 21 characters, but this has 20 characters.',
    ]],
    ['too long', 'L17110MH1973PLC0197866', [
      'A CIN has 21 characters, but this has 22 characters.',
    ]],
    ['missing first letter', '17110MH1973PLC019786', [
      'A CIN has 21 characters, but this has 20 characters.',
    ]],
    ['letter O for zero', 'L1711OMH1973PLC019786', [
      'Character 6 (industry code) should be a digit, but it is the letter O. Did you mean the digit 0?',
    ]],
    ['21 characters, but one segment short and another long', 'L1711MH1973PLC0197866', [
      'The letters and digits are not in the right places for a CIN.',
    ]],
    ['wrong first letter', 'X17110MH1973PLC019786', [
      'A CIN starts with L (listed) or U (unlisted), but this starts with X.',
    ]],
    ['year 0000', 'L17110MH0000PLC019786', ['The year of incorporation is 0000, which is not a real year.']],
    ['future year', 'L17110MH2027PLC019786', ['The year of incorporation is 2027, which is in the future.']],
    ['two problems at once', 'X17110MH2073PLC019786', [
      'A CIN starts with L (listed) or U (unlisted), but this starts with X.',
      'The year of incorporation is 2073, which is in the future.',
    ]],
    ['inner space', 'L17110 MH1973PLC019786', ['Remove the space after character 6.']],
    ['several inner spaces', 'L17110 MH 1973 PLC 019786', [
      'Remove the spaces and symbols. A CIN has only letters and digits.',
    ]],
    ['hidden character', 'L17110\u200bMH1973PLC019786', ['Remove the hidden character after character 6.']],
    ['Cyrillic letter', 'L17110МH1973PLC019786', [
      'Character 7 (state code) should be a letter, but it is “М”, which is not an English letter or digit.',
    ]],
  ])('explains: %s', (_, value, expected) => {
    expect(messages(value)).toEqual(expected)
  })
})

describe('hints about the likely cause', () => {
  const hint = (value: string) => {
    const result = validate(value, YEAR)
    return result.valid ? undefined : result.hint
  }

  test.each([
    ['one digit short', 'L17110MH1973PLC01978', 'It looks like the registration number has 5 digits instead of 6.'],
    ['missing first letter', '17110MH1973PLC019786', 'It looks like the listing status is missing.'],
    ['cut short', 'U72900MH', 'It looks like the year of incorporation, company type and registration number are missing.'],
    ['two segments wrong', 'L1711MH1973PLC0197866',
      'It looks like the industry code has 4 digits instead of 5 and the registration number has 7 digits instead of 6.'],
  ])('guesses, and words it as a guess: %s', (_, value, expected) => {
    expect(hint(value)).toBe(expected)
  })

  test.each([
    ['a clear typo', 'L1711OMH1973PLC019786'],
    ['text with no CIN pattern', 'L1A2B3C4D5E6F7G8'],
  ])('stays silent for %s', (_, value) => {
    expect(hint(value)).toBeUndefined()
  })
})

describe('invalid LLPINs', () => {
  test.each([
    ['too few digits', 'AAA-123', ['The second part of an LLPIN has 4 digits, but this has 3 digits.']],
    ['too few letters', 'AA-1234', ['The first part of an LLPIN has 3 letters, but this has 2 letters.']],
    ['digit among the letters', 'AA1-1234', [
      'Character 3 (first part) should be a letter, but it is the digit 1. Did you mean the letter I?',
    ]],
    ['letter among the digits', 'AAA-12O4', [
      'Character 6 (second part) should be a digit, but it is the letter O. Did you mean the digit 0?',
    ]],
    ['space for a hyphen', 'AAA 1234', ['Use a single hyphen between the letters and digits, as in AAA-1234.']],
    ['en dash for a hyphen', 'AAA–1234', ['Use a single hyphen between the letters and digits, as in AAA-1234.']],
    ['hyphen in the wrong place', 'AA-A1234', [
      'The first part of an LLPIN has 3 letters, but this has 2 letters.',
      'The second part of an LLPIN has 4 digits, but this has 5 characters.',
    ]],
  ])('explains: %s', (_, value, expected) => {
    expect(messages(value)).toEqual(expected)
  })
})

describe('highlighted characters', () => {
  const highlighted = (value: string) => {
    const result = validate(value, YEAR)
    return result.valid ? [] : result.errors.flatMap((error) => error.highlight ?? [])
  }

  test.each([
    ['a wrong character', 'L1711OMH1973PLC019786', [5]],
    ['a wrong first letter', 'X17110MH1973PLC019786', [0]],
    ['a future year', 'L17110MH2073PLC019786', [8, 9, 10, 11]],
    ['an inner space', 'L17110 MH1973PLC019786', [6]],
    ['a wrong character after an inner space', 'L17110 M11973PLC019786', [6, 8]],
    ['a wrong LLPIN character after the hyphen', 'AAA-12O4', [6]],
    ['a space for an LLPIN hyphen', 'AAA 1234', [3]],
  ])('marks %s', (_, value, expected) => {
    expect(highlighted(value)).toEqual(expected)
  })

  test.each([
    ['a missing digit', 'L17110MH1973PLC01978'],
    ['a shifted CIN', 'L1711MH1973PLC0197866'],
    ['a short LLPIN', 'AAA-123'],
  ])('marks nothing when the position is a guess: %s', (_, value) => {
    expect(highlighted(value)).toEqual([])
  })
})

describe('lines that are not a single identifier', () => {
  test.each([
    ['trailing comma', 'L17110MH1973PLC019786,', 'Remove everything except the CIN itself: L17110MH1973PLC019786.'],
    ['label', 'LLPIN: AAA-1234', 'Remove everything except the LLPIN itself: AAA-1234.'],
    ['numbered list', '1. L17110MH1973PLC019786', 'Remove everything except the CIN itself: L17110MH1973PLC019786.'],
    ['two on one line', 'L17110MH1973PLC019786, AAA-1234', 'This line has 2 identifiers. Put each one on its own line.'],
  ])('explains: %s', (_, value, expected) => {
    expect(messages(value)).toEqual([expected])
  })

  test('says when the text is neither', () => {
    expect(validate('HELLO', YEAR)).toMatchObject({ valid: false, likelyKind: null, errors: [{ code: 'unrecognised' }] })
  })
})

test.each(['1', 'A', 'A1', ' ', 'L1', '-1'])('copes with one enormous line of %j', (unit) => {
  const start = performance.now()
  const { value } = normalizeLine(`L17110${unit.repeat(100_000)}!`)
  expect(validate(value, YEAR).valid).toBe(false)
  expect(performance.now() - start).toBeLessThan(1000)
})

test('uses the year in India, not on the visitor’s device', () => {
  expect(currentYearInIndia(new Date('2026-12-31T18:29:00Z'))).toBe(2026)
  expect(currentYearInIndia(new Date('2026-12-31T18:31:00Z'))).toBe(2027)
})
