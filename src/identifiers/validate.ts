import { findCompleteIdentifiers, identify, lettersAndDigits, type IdentifierKind } from './identify'

export type ErrorCode =
  | 'unrecognised'
  | 'multiple-identifiers'
  | 'extra-text'
  | 'separator'
  | 'length'
  | 'segment-length'
  | 'wrong-character'
  | 'listing-status'
  | 'year-zero'
  | 'year-future'

export interface ValidationError {
  code: ErrorCode
  message: string
}

export type ValidationResult =
  | { valid: true; kind: IdentifierKind }
  | { valid: false; kind: IdentifierKind | null; errors: ValidationError[] }

interface Segment {
  name: string
  type: 'letter' | 'digit'
  length: number
}

const CIN_SEGMENTS: Segment[] = [
  { name: 'listing status', type: 'letter', length: 1 },
  { name: 'industry code', type: 'digit', length: 5 },
  { name: 'state code', type: 'letter', length: 2 },
  { name: 'year of incorporation', type: 'digit', length: 4 },
  { name: 'company type', type: 'letter', length: 3 },
  { name: 'registration number', type: 'digit', length: 6 },
]
const CIN_LENGTH = 21
const YEAR_SEGMENT = 3

const LLPIN_SEGMENTS: [Segment, Segment] = [
  { name: 'first part', type: 'letter', length: 3 },
  { name: 'second part', type: 'digit', length: 4 },
]

/**
 * Checks structure only. It knows nothing about state or company type codes, so a gap in our lookup
 * tables can never make an identifier invalid. Expects a value from normalizeLine().
 */
export function validate(value: string, currentYear = currentYearInIndia()): ValidationResult {
  const found = findCompleteIdentifiers(value)
  if (found.length > 1) {
    return invalid(null, [
      error('multiple-identifiers', `This line has ${found.length} identifiers. Put each one on its own line.`),
    ])
  }
  const [only] = found
  if (only && only.text !== value) {
    return invalid(only.kind, [
      error('extra-text', `Remove everything except the ${only.kind} itself: ${only.text}.`),
    ])
  }

  const kind = identify(value)
  if (!kind) {
    return invalid(null, [
      error(
        'unrecognised',
        'This doesn’t look like a CIN (21 characters, such as L17110MH1973PLC019786) or an LLPIN (such as AAA-1234).',
      ),
    ])
  }

  const errors = kind === 'CIN' ? checkCin(value, currentYear) : checkLlpin(value)
  return errors.length === 0 ? { valid: true, kind } : invalid(kind, errors)
}

/** India's year, so the answer doesn't depend on where the visitor's device is. */
export function currentYearInIndia(now = new Date()): number {
  return Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(now))
}

function checkCin(value: string, currentYear: number): ValidationError[] {
  const errors = findSeparators(value)
  const chars = lettersAndDigits(value)
  const runs = splitIntoRuns(chars)
  const segmentErrors = runs ? checkSegmentLengths(runs) : []

  if (chars.length !== CIN_LENGTH) {
    const count = `${chars.length.toLocaleString('en-IN')} character${chars.length === 1 ? '' : 's'}`
    errors.push(error('length', `A CIN has 21 characters, but this has ${count}.`))
    errors.push(...segmentErrors)
    if (runs) errors.push(...checkYear(runs[YEAR_SEGMENT] ?? '', currentYear))
    return errors
  }

  // With 21 characters, a mistake is either a wrong character or segments of the wrong length.
  // Report whichever explanation needs fewer corrections.
  const characterErrors = checkCharacters(chars, CIN_SEGMENTS, 0)
  if (runs && segmentErrors.length > 0 && segmentErrors.length < characterErrors.length) {
    errors.push(...segmentErrors, ...checkYear(runs[YEAR_SEGMENT] ?? '', currentYear))
    return errors
  }

  const status = chars[0] ?? ''
  if (/[A-Z]/.test(status) && !/[LU]/.test(status)) {
    errors.push(error('listing-status', `A CIN starts with L (listed) or U (unlisted), but this starts with ${status}.`))
  }
  errors.push(...characterErrors, ...checkYear(chars.slice(8, 12).join(''), currentYear))
  return errors
}

function checkLlpin(value: string): ValidationError[] {
  const errors: ValidationError[] = []
  const separators = value.replace(/[\p{L}\p{N}]/gu, '')
  if (separators !== '' && separators !== '-') {
    errors.push(error('separator', 'Use a single hyphen between the letters and digits, as in AAA-1234.'))
  }

  const [left = '', right = ''] =
    separators === '-' ? value.split('-') : (splitIntoRuns(lettersAndDigits(value)) ?? [])

  let offset = 0
  for (const [segment, text] of [
    [LLPIN_SEGMENTS[0], left],
    [LLPIN_SEGMENTS[1], right],
  ] as const) {
    const chars = [...text]
    if (chars.length !== segment.length) {
      const noun = chars.every((char) => matches(char, segment.type)) ? segment.type : 'character'
      errors.push(
        error(
          'segment-length',
          `The ${segment.name} of an LLPIN has ${plural(segment.length, segment.type)}, but this has ${plural(chars.length, noun)}.`,
        ),
      )
    } else {
      errors.push(...checkCharacters(chars, [segment], offset))
    }
    offset += chars.length
  }
  return errors
}

/** Reports spaces, punctuation and hidden characters, counting only the letters and digits before them. */
function findSeparators(value: string): ValidationError[] {
  const gaps = [...value.matchAll(/[^\p{L}\p{N}]+/gu)]
  const [gap] = gaps
  if (!gap) return []
  if (gaps.length > 1) {
    return [error('separator', 'Remove the spaces and symbols. A CIN has only letters and digits.')]
  }
  const position = lettersAndDigits(value.slice(0, gap.index)).length
  const where = position === 0 ? 'at the start' : `after character ${position}`
  return [error('separator', `Remove the ${describeSeparator(gap[0])} ${where}.`)]
}

function describeSeparator(text: string): string {
  if (/^\s+$/.test(text)) return text.length === 1 ? 'space' : 'spaces'
  if (/^\p{C}+$/u.test(text)) return 'hidden character'
  return `“${text.length > 10 ? `${text.slice(0, 10)}…` : text}”`
}

function checkCharacters(chars: string[], segments: Segment[], offset: number): ValidationError[] {
  const expected = segments.flatMap((segment) => Array<Segment>(segment.length).fill(segment))
  return expected.flatMap((segment, index) => {
    const char = chars[index] ?? ''
    if (matches(char, segment.type)) return []

    const position = offset + index + 1
    const suggestion = suggestReplacement(char, segment)
    const hint = suggestion ? ` Did you mean ${suggestion}?` : ''
    return [
      error(
        'wrong-character',
        `Character ${position} (${segment.name}) should be a ${segment.type}, but it is ${describeCharacter(char)}.${hint}`,
      ),
    ]
  })
}

function describeCharacter(char: string): string {
  if (/[A-Z]/.test(char)) return `the letter ${char}`
  if (/\d/.test(char)) return `the digit ${char}`
  return `“${char}”, which is not an English letter or digit`
}

/** Only for characters that are easy to confuse. It is a hint: we never change the identifier. */
function suggestReplacement(char: string, segment: Segment): string | undefined {
  if (segment.type === 'digit') return { O: '0', I: '1', L: '1' }[char]
  if (segment.name === 'listing status') return { '1': 'L' }[char]
  return { '0': 'O', '1': 'I' }[char]
}

/**
 * Splits L17110MH… into L, 17110, MH and so on. Letters and digits alternate in both identifiers, so
 * this shows which segment is too short or long even when the total length is wrong.
 * Returns null when the text doesn't follow that pattern.
 */
function splitIntoRuns(chars: string[]): string[] | null {
  if (chars.some((char) => !/[A-Z0-9]/.test(char))) return null
  const runs: string[] = chars.join('').match(/[A-Z]+|\d+/g) ?? []
  if (/^\d/.test(runs[0] ?? '')) runs.unshift('')
  return runs.length <= CIN_SEGMENTS.length ? runs : null
}

function checkSegmentLengths(runs: string[]): ValidationError[] {
  return CIN_SEGMENTS.flatMap((segment, index) => {
    const length = runs[index]?.length ?? 0
    if (length === segment.length) return []
    const message =
      length === 0
        ? `The ${segment.name} is missing (${plural(segment.length, segment.type)}).`
        : `The ${segment.name} should have ${plural(segment.length, segment.type)}, but this has ${length.toLocaleString('en-IN')}.`
    return [error('segment-length', message)]
  })
}

function checkYear(year: string, currentYear: number): ValidationError[] {
  if (!/^\d{4}$/.test(year)) return []
  if (year === '0000') {
    return [error('year-zero', 'The year of incorporation is 0000, which is not a real year.')]
  }
  if (Number(year) > currentYear) {
    return [error('year-future', `The year of incorporation is ${year}, which is in the future.`)]
  }
  return []
}

function matches(char: string, type: Segment['type']): boolean {
  return type === 'letter' ? /^[A-Z]$/.test(char) : /^[0-9]$/.test(char)
}

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function error(code: ErrorCode, message: string): ValidationError {
  return { code, message }
}

function invalid(kind: IdentifierKind | null, errors: ValidationError[]): ValidationResult {
  return { valid: false, kind, errors }
}
