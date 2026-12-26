import { COMPANY_TYPES } from './companyTypes'
import type { IdentifierKind } from './identify'
import { STATE_CODES } from './states'

export type WarningCode =
  | 'unknown-state'
  | 'unknown-company-type'
  | 'disputed-company-type'
  | 'old-year'
  | 'listed-private'
  | 'zero-number'

export interface Warning {
  code: WarningCode
  message: string
}

export interface DecodedCin {
  kind: 'CIN'
  listing: 'Listed' | 'Unlisted'
  /** Shown as it is: the same code can mean different things in different NIC editions. */
  industryCode: string
  /** name is missing when we don't recognise the code. */
  state: { code: string; name?: string; roc?: string }
  year: number
  companyType: { code: string; name?: string; note?: string }
  registrationNumber: string
  warnings: Warning[]
}

/** An LLPIN is only a serial number: it says nothing about state, year or listing status. */
export interface DecodedLlpin {
  kind: 'LLPIN'
  warnings: Warning[]
}

export type Decoded = DecodedCin | DecodedLlpin

// India's first law for registering companies dates from 1850. This is our judgement, so it only warns.
const OLDEST_EXPECTED_YEAR = 1850

/**
 * Explains an identifier that validate() has already accepted. Anything doubtful becomes a warning.
 * Nothing here can make an identifier invalid.
 */
export function decode(kind: IdentifierKind, value: string): Decoded {
  return kind === 'CIN' ? decodeCin(value) : decodeLlpin(value)
}

function decodeCin(value: string): DecodedCin {
  const listing = value.startsWith('L') ? 'Listed' : 'Unlisted'
  const stateCode = value.slice(6, 8)
  const year = value.slice(8, 12)
  const typeCode = value.slice(12, 15)
  const registrationNumber = value.slice(15)

  const state = STATE_CODES[stateCode]
  const companyType = COMPANY_TYPES[typeCode]
  const warnings: Warning[] = []

  if (!state) {
    warnings.push({
      code: 'unknown-state',
      message: `We don’t recognise the state code ${stateCode}. It may be a typing mistake, or a code missing from our list.`,
    })
  }
  if (Number(year) < OLDEST_EXPECTED_YEAR) {
    warnings.push({ code: 'old-year', message: `The year ${year} is unusually early for an Indian company. Please check it.` })
  }
  if (!companyType) {
    warnings.push({
      code: 'unknown-company-type',
      message: `We don’t recognise the company type ${typeCode}. It may be a typing mistake, or a code missing from our list.`,
    })
  }
  if (companyType?.disputed) {
    warnings.push({ code: 'disputed-company-type', message: companyType.disputed })
  }
  if (listing === 'Listed' && (typeCode === 'PTC' || typeCode === 'OPC')) {
    warnings.push({
      code: 'listed-private',
      message: `The first letter says listed, but ${typeCode} means a ${companyType?.name.toLowerCase()}, which is not normally listed.`,
    })
  }
  if (registrationNumber === '000000') {
    warnings.push({ code: 'zero-number', message: 'The registration number is all zeros. Please check it.' })
  }

  return {
    kind: 'CIN',
    listing,
    industryCode: value.slice(1, 6),
    state: { code: stateCode, ...(state && { name: state.state }), ...(state?.roc && { roc: state.roc }) },
    year: Number(year),
    companyType: {
      code: typeCode,
      ...(companyType && { name: companyType.name }),
      ...(companyType?.note && { note: companyType.note }),
    },
    registrationNumber,
    warnings,
  }
}

function decodeLlpin(value: string): DecodedLlpin {
  const warnings: Warning[] = value.endsWith('-0000')
    ? [{ code: 'zero-number', message: 'The number part is all zeros. Please check it.' }]
    : []
  return { kind: 'LLPIN', warnings }
}
