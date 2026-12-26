import { useId, useState, type ReactNode } from 'react'
import type { CheckedLine, InvalidLine, ValidLine } from '../identifiers/checkList'
import { CinBreakdown, ShadedCin } from './CinBreakdown'

/** Shared with the column headings, so the two always line up. */
export const COLUMNS =
  'xl:grid-cols-[2.5rem_14rem_minmax(0,1.35fr)_4.5rem_minmax(0,1fr)_3rem_9.5rem_9.5rem] xl:gap-x-4'

const LONGEST_SHOWN = 42

export function ResultRow({ line }: { line: CheckedLine }) {
  const [open, setOpen] = useState(false)
  const breakdownId = useId()
  const cin = line.valid && line.decoded.kind === 'CIN' ? line.decoded : null

  return (
    <li className="px-4 py-4 sm:px-5">
      <div className={`grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 text-[15px] xl:items-baseline ${COLUMNS}`}>
        <span className="pt-0.5 text-sm text-muted tabular-nums xl:pt-0">
          <span className="sr-only">Line </span>
          {line.line}
        </span>

        {/* Stacked on small screens. On large ones, the children sit in the row's own columns. */}
        <div className="xl:contents">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 xl:contents">
            <Identifier line={line} shaded={open} />
            <StatusBadge line={line} />
          </div>
          {line.valid ? <Facts line={line} /> : <Problems line={line} />}
          {line.valid && <Notes line={line} />}
          {cin && (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls={open ? breakdownId : undefined}
              className="-mb-2 -ml-2 inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm whitespace-nowrap font-medium text-brand-text hover:underline focus-visible:outline-2 focus-visible:outline-brand xl:col-start-8 xl:row-start-1 xl:-my-3 xl:ml-0 xl:justify-self-end"
            >
              {open ? 'Hide breakdown' : 'View breakdown'}
              <span className="sr-only"> for {line.value}</span>
              <Chevron open={open} />
            </button>
          )}
        </div>
      </div>
      {open && cin && <CinBreakdown id={breakdownId} cin={line.value} decoded={cin} />}
    </li>
  )
}

function Identifier({ line, shaded }: { line: CheckedLine; shaded: boolean }) {
  return (
    <span className="font-mono font-medium wrap-anywhere text-ink xl:col-start-2 xl:row-start-1">
      {shaded ? <ShadedCin cin={line.value} /> : <MarkedText line={line} />}
    </span>
  )
}

/** The text of the line, with only the characters we are certain about marked as wrong. */
function MarkedText({ line }: { line: CheckedLine }) {
  const wrong = new Set(line.valid ? [] : line.errors.flatMap((error) => error.highlight ?? []))
  // Text that is neither a CIN nor an LLPIN is shown as it was typed, not in capitals.
  const text = !line.valid && line.likelyKind === null ? line.raw.trim() : line.value
  const chars = [...text.slice(0, LONGEST_SHOWN * 2)]

  return (
    <>
      {chars.slice(0, LONGEST_SHOWN).map((char, index) =>
        wrong.has(index) ? (
          <mark key={index} className="rounded-xs bg-invalid/15 text-invalid underline decoration-2 underline-offset-4">
            {/[\s\p{C}]/u.test(char) ? '\u00a0' : char}
          </mark>
        ) : (
          char
        ),
      )}
      {chars.length > LONGEST_SHOWN && '…'}
    </>
  )
}

function StatusBadge({ line }: { line: CheckedLine }) {
  const warnings = line.valid ? line.decoded.warnings.length : 0
  const [label, colours] = !line.valid
    ? ['Invalid', 'bg-invalid-tint text-invalid']
    : warnings > 0
      ? [`Valid · ${warnings} ${warnings === 1 ? 'warning' : 'warnings'}`, 'bg-warning-tint text-warning']
      : ['Valid', 'bg-valid-tint text-valid']
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap xl:col-start-7 xl:row-start-1 xl:justify-self-start ${colours}`}
    >
      {label}
    </span>
  )
}

function Facts({ line }: { line: ValidLine }) {
  const { decoded } = line
  if (decoded.kind === 'LLPIN') {
    return (
      <p className="mt-1 xl:contents">
        <span className="text-ink xl:col-start-3 xl:row-start-1">Limited liability partnership</span>{' '}
        <span className="block text-sm text-muted xl:col-span-3 xl:col-start-4 xl:row-start-1">
          An LLPIN doesn’t show state, year or listing.
        </span>
      </p>
    )
  }

  const { companyType, state } = decoded
  // The dot goes after each fact, so a wrapped line never starts with one.
  const dot = 'max-xl:after:ml-1.5 max-xl:after:text-muted max-xl:after:content-["·"]'
  return (
    <p className="mt-1 text-ink xl:contents">
      <span className={`${dot} xl:col-start-3 xl:row-start-1`}>{companyType.name ?? `Company, type ${companyType.code} unknown`}</span>{' '}
      <span className={`${dot} xl:col-start-4 xl:row-start-1`}>{decoded.listing}</span>{' '}
      <span className={`${dot} xl:col-start-5 xl:row-start-1`}>
        {state.name ?? `State ${state.code} unknown`}
        {state.roc && <span className="text-sm text-muted xl:block"> {state.roc}</span>}
      </span>{' '}
      <span className="tabular-nums xl:col-start-6 xl:row-start-1">{line.value.slice(8, 12)}</span>
    </p>
  )
}

function Problems({ line }: { line: InvalidLine }) {
  return (
    <div className="mt-2 leading-snug xl:col-span-4 xl:col-start-3 xl:row-start-1 xl:mt-0">
      <ul className="space-y-1 text-ink">
        {line.errors.map((error) => (
          <li key={error.message}>{error.message}</li>
        ))}
      </ul>
      {line.hint && <p className="mt-1 text-sm text-muted">{line.hint}</p>}
    </div>
  )
}

function Notes({ line }: { line: ValidLine }) {
  const { warnings } = line.decoded
  if (warnings.length === 0 && !line.hyphenAdded && !line.duplicateOf) return null
  return (
    <div className="mt-1.5 space-y-1 text-sm leading-snug xl:col-span-6 xl:col-start-3 xl:row-start-2">
      {warnings.map((warning) => (
        <Note key={warning.code} className="text-warning">
          {warning.message}
        </Note>
      ))}
      {line.duplicateOf && <Note className="text-muted">Same as line {line.duplicateOf}.</Note>}
      {line.hyphenAdded && <Note className="text-muted">We added the missing hyphen to read this as {line.value}.</Note>}
    </div>
  )
}

function Note({ className, children }: { className: string; children: ReactNode }) {
  return <p className={className}>{children}</p>
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-4 fill-none stroke-current stroke-[1.75] transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
