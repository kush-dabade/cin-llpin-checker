import { decode, type Decoded } from './decode'
import type { IdentifierKind } from './identify'
import { normalizeLine, type NormalizedLine } from './normalize'
import { currentYearInIndia, validate, type ValidationError } from './validate'

interface CheckedLineBase extends NormalizedLine {
  /** Line number in the text box, counting blank lines, so the user can find it. */
  line: number
}

export interface ValidLine extends CheckedLineBase {
  valid: true
  decoded: Decoded
  /** Line number where this identifier first appeared. */
  duplicateOf?: number
}

export interface InvalidLine extends CheckedLineBase {
  valid: false
  likelyKind: IdentifierKind | null
  errors: ValidationError[]
  hint?: string
}

export type CheckedLine = ValidLine | InvalidLine

export interface Summary {
  /** Lines that aren't blank. Always equal to valid + invalid. */
  total: number
  valid: number
  invalid: number
  /** Valid lines with at least one warning. Already included in valid. */
  withWarnings: number
  /** Repeats after the first appearance. Already included in valid. */
  duplicates: number
}

export interface CheckResult {
  lines: CheckedLine[]
  summary: Summary
}

/** Checks pasted text, one identifier per line. This is the only function the UI needs. */
export function checkList(text: string, currentYear = currentYearInIndia()): CheckResult {
  const lines: CheckedLine[] = []
  const summary: Summary = { total: 0, valid: 0, invalid: 0, withWarnings: 0, duplicates: 0 }
  const firstSeen = new Map<string, number>()

  text.split(/\r\n|\r|\n/).forEach((raw, index) => {
    const normalized = normalizeLine(raw)
    const { value } = normalized
    if (value === '') return

    const line = index + 1
    summary.total++

    const result = validate(value, currentYear)
    if (!result.valid) {
      const { likelyKind, errors, hint } = result
      lines.push({ ...normalized, line, valid: false, likelyKind, errors, ...(hint && { hint }) })
      summary.invalid++
      return
    }

    const decoded = decode(result.kind, value)
    const duplicateOf = firstSeen.get(value)
    lines.push({ ...normalized, line, valid: true, decoded, ...(duplicateOf && { duplicateOf }) })
    summary.valid++
    if (decoded.warnings.length > 0) summary.withWarnings++
    if (duplicateOf) summary.duplicates++
    else firstSeen.set(value, line)
  })

  return { lines, summary }
}
