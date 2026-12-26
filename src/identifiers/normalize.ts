export interface NormalizedLine {
  /** The line exactly as the user typed it. */
  raw: string
  /** The cleaned-up text that every later step works on. */
  value: string
  /** True when an otherwise correct LLPIN was missing its hyphen, so the UI can say so. */
  hyphenAdded: boolean
}

// trim() misses zero-width characters, which often come along when copying from PDFs and web pages.
const WITHOUT_OUTER_BLANKS = /[^\s\p{Cf}](?:.*[^\s\p{Cf}])?/su
const LLPIN_WITHOUT_HYPHEN = /^([A-Z]{3})(\d{4})$/

/** Makes only harmless changes. Anything inside the identifier is left for validation to report. */
export function normalizeLine(raw: string): NormalizedLine {
  const trimmed = WITHOUT_OUTER_BLANKS.exec(raw)?.[0] ?? ''
  // Only a-z: toUpperCase() on the whole line would turn some foreign letters into English ones.
  const value = trimmed.replace(/[a-z]+/g, (letters) => letters.toUpperCase())

  const missingHyphen = LLPIN_WITHOUT_HYPHEN.exec(value)
  if (missingHyphen) {
    return { raw, value: `${missingHyphen[1]}-${missingHyphen[2]}`, hyphenAdded: true }
  }
  return { raw, value, hyphenAdded: false }
}
