import { useState } from 'react'
import type { CheckedLine, CheckResult, Summary } from '../identifiers/checkList'
import { COLUMNS, ResultRow } from './ResultRow'

const PAGE_SIZE = 100

interface Filter {
  label: string
  count: (summary: Summary) => number
  includes: (line: CheckedLine) => boolean
}

const ALL: Filter = { label: 'All', count: (summary) => summary.total, includes: () => true }
const FILTERS: Filter[] = [
  ALL,
  { label: 'Invalid', count: (summary) => summary.invalid, includes: (line) => !line.valid },
  {
    label: 'With warnings',
    count: (summary) => summary.withWarnings,
    includes: (line) => line.valid && line.decoded.warnings.length > 0,
  },
  { label: 'Valid', count: (summary) => summary.valid, includes: (line) => line.valid },
  {
    label: 'Duplicates',
    count: (summary) => summary.duplicates,
    includes: (line) => line.valid && line.duplicateOf !== undefined,
  },
]

export function Results({ result, outOfDate }: { result: CheckResult; outOfDate: boolean }) {
  const { lines, summary } = result
  const [filter, setFilter] = useState(ALL)
  const [limit, setLimit] = useState(PAGE_SIZE)

  const matching = lines.filter(filter.includes)
  const shown = matching.slice(0, limit)
  const remaining = matching.length - shown.length

  return (
    <section aria-label="Results">
      {outOfDate && (
        <p className="mb-4 rounded-xl bg-brand-tint px-4 py-3 text-[15px] text-brand-text">
          Your list has changed. Check again to update these results.
        </p>
      )}

      <div role="group" aria-label="Filter results" className="flex flex-wrap gap-2">
        {FILTERS.filter((option) => option === ALL || option.count(summary) > 0).map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={option === filter}
            onClick={() => {
              setFilter(option)
              setLimit(PAGE_SIZE)
            }}
            className={`min-h-11 cursor-pointer rounded-full border px-4 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              option === filter
                ? 'border-brand bg-brand-tint font-medium text-brand-text'
                : 'border-line bg-white text-body hover:border-brand'
            }`}
          >
            {option.label} <span className="tabular-nums">{format(option.count(summary))}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        <div
          aria-hidden="true"
          className={`hidden border-b border-line bg-panel px-5 py-3 text-sm text-muted xl:grid ${COLUMNS}`}
        >
          <span>Line</span>
          <span>Identifier</span>
          <span>Type</span>
          <span>Listing</span>
          <span>State</span>
          <span>Year</span>
          <span>Result</span>
        </div>
        <ul className="divide-y divide-line">
          {shown.map((line) => (
            <ResultRow key={line.line} line={line} />
          ))}
        </ul>
      </div>

      {remaining > 0 && (
        <div className="mt-5 text-center">
          <p className="text-sm text-muted">
            Showing {format(shown.length)} of {format(matching.length)}
          </p>
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE_SIZE)}
            className="mt-2 min-h-11 cursor-pointer rounded-lg border border-brand px-5 font-medium text-brand-text transition-colors hover:bg-brand-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Show {format(Math.min(remaining, PAGE_SIZE))} more
          </button>
        </div>
      )}
    </section>
  )
}

export function format(count: number): string {
  return count.toLocaleString('en-IN')
}
