export type IdentifierKind = 'CIN' | 'LLPIN'

const CIN = '[LU]\\d{5}[A-Z]{2}\\d{4}[A-Z]{3}\\d{6}'
const LLPIN = '[A-Z]{3}-?\\d{4}'

/** Letters and digits only, in any script. Spaces, punctuation and hidden characters are dropped. */
export function lettersAndDigits(value: string): string[] {
  return value.match(/[\p{L}\p{N}]/gu) ?? []
}

/**
 * Decides which identifier the user most likely meant, so that we can explain what is wrong with it.
 * This is a best guess about malformed input. It never decides whether the input is valid.
 */
export function identify(value: string): IdentifierKind | null {
  // Three characters, a hyphen, four characters is an LLPIN's outline, even with a wrong character.
  if (/^[A-Z0-9]{3}-[A-Z0-9]{4}$/.test(value) && /^\d*[A-Z]/.test(value) && /\d/.test(value)) {
    return 'LLPIN'
  }

  const compact = lettersAndDigits(value).join('')
  if (looksLikeCin(compact)) return 'CIN'

  // A few letters followed by a few digits. One letter is excluded: F01234 is a foreign company number.
  if (/^[A-Z]{2,4}\d{2,6}$/.test(compact)) return 'LLPIN'

  return null
}

function looksLikeCin(compact: string): boolean {
  // L or U followed by digits is how every CIN starts, so this catches ones that were cut short.
  if (/^[LU]\d{2}/.test(compact)) return true

  // A CIN has 15 digits and 6 letters. Requiring 10 digits keeps out names, PANs and GSTINs.
  const digits = compact.match(/\d/g)?.length ?? 0
  return compact.length >= 15 && digits >= 10 && /[A-Z]/.test(compact)
}

export interface Embedded {
  kind: IdentifierKind
  text: string
}

/** Finds complete identifiers inside a longer line, such as "CIN: L17110MH1973PLC019786". */
export function findCompleteIdentifiers(value: string): Embedded[] {
  const standalone = (pattern: string) =>
    new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, 'gu')

  const cins = value.match(standalone(CIN)) ?? []
  // Part of a broken CIN can look like an LLPIN, so don't search for one inside a broken CIN.
  const brokenCin = cins.length === 0 && looksLikeCin(lettersAndDigits(value).join(''))
  const llpins = brokenCin ? [] : (value.match(standalone(LLPIN)) ?? [])

  return [
    ...cins.map((text): Embedded => ({ kind: 'CIN', text })),
    ...llpins.map((text): Embedded => ({ kind: 'LLPIN', text })),
  ]
}
