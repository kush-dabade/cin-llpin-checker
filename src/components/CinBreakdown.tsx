import type { DecodedCin } from '../identifiers/decode'

/** Where each part of a CIN starts and ends. */
const PARTS = [
  [0, 1],
  [1, 6],
  [6, 8],
  [8, 12],
  [12, 15],
  [15, 21],
] as const

// Two alternating shades. The CIN in the row above uses the same ones, so its parts can be matched up.
const SHADES = ['bg-brand/25', 'bg-brand/10']
const shade = (index: number) => SHADES[index % 2]

/** The CIN as one piece of text, with its parts shaded to match the breakdown. */
export function ShadedCin({ cin }: { cin: string }) {
  return PARTS.map(([start, end], index) => (
    <span key={start} className={`py-0.5 ${shade(index)}`}>
      {cin.slice(start, end)}
    </span>
  ))
}

/**
 * A continuous band of the CIN's parts, each pointing at what it means. The band runs across the top
 * on large screens and down the left on small ones.
 */
export function CinBreakdown({ id, cin, decoded }: { id: string; cin: string; decoded: DecodedCin }) {
  const { state, companyType } = decoded
  const meanings: { label: string; meaning: string; detail?: string | undefined }[] = [
    { label: 'Listing status', meaning: decoded.listing },
    { label: 'Industry code', meaning: 'Main activity, as a NIC code' },
    { label: 'State', meaning: state.name ?? 'Not recognised', detail: state.roc },
    { label: 'Year', meaning: `Incorporated in ${decoded.year}` },
    { label: 'Company type', meaning: companyType.name ?? 'Not recognised', detail: companyType.note },
    { label: 'Registration number', meaning: 'Given by the Registrar of Companies' },
  ]

  return (
    <dl
      id={id}
      className="mt-3 overflow-hidden rounded-xl border border-line bg-white lg:mt-4 lg:grid lg:grid-cols-[0.8fr_1fr_1fr_1fr_1.35fr_1.15fr]"
    >
      {meanings.map(({ label, meaning, detail }, index) => (
        <div key={label} className="group grid grid-cols-[5.5rem_1fr] lg:block">
          <dt className={`relative flex items-center px-3 font-mono font-medium text-ink lg:px-4 lg:py-2.5 lg:text-lg ${shade(index)}`}>
            {cin.slice(...PARTS[index]!)}
            <span className="sr-only">, {label}</span>
            <Pointer />
          </dt>
          <dd className="border-line py-3 pr-3 pl-5 text-[15px] leading-snug text-ink group-not-last:border-b lg:h-full lg:px-4 lg:pt-4 lg:pb-3.5 lg:group-not-last:border-r lg:group-not-last:border-b-0">
            <span aria-hidden="true" className="mb-0.5 block text-[13px] text-muted">
              {label}
            </span>
            {meaning}
            {detail && <span className="mt-1 block text-[13px] text-muted">{detail}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A small arrow from a part to its meaning: rightwards on small screens, downwards on large ones. */
function Pointer() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 14"
      className="absolute top-1/2 left-full h-3 w-[7px] -translate-y-1/2 fill-brand/60 lg:top-full lg:left-5 lg:origin-top-left lg:translate-x-3 lg:translate-y-0 lg:rotate-90"
    >
      <path d="M0 0 8 7 0 14Z" />
    </svg>
  )
}
