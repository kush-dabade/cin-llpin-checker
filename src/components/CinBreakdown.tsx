import type { DecodedCin } from '../identifiers/decode'

/** The CIN split into its six parts, in the order they appear, each with what it means. */
export function CinBreakdown({ id, cin, decoded }: { id: string; cin: string; decoded: DecodedCin }) {
  const { state, companyType } = decoded
  const parts = [
    { code: cin.slice(0, 1), label: 'Listing status', meaning: decoded.listing },
    { code: decoded.industryCode, label: 'Industry code', meaning: 'Main activity, as a NIC code' },
    { code: state.code, label: 'State', meaning: state.name ?? 'Not recognised', detail: state.roc },
    { code: cin.slice(8, 12), label: 'Year', meaning: `Incorporated in ${cin.slice(8, 12)}` },
    { code: companyType.code, label: 'Company type', meaning: companyType.name ?? 'Not recognised', detail: companyType.note },
    { code: decoded.registrationNumber, label: 'Registration number', meaning: 'Given by the Registrar of Companies' },
  ]

  return (
    <dl
      id={id}
      className="mt-3 divide-y divide-line rounded-xl border border-line bg-panel lg:mt-4 lg:grid lg:grid-cols-[0.8fr_1fr_1fr_1fr_1.35fr_1.15fr] lg:divide-x lg:divide-y-0"
    >
      {parts.map(({ code, label, meaning, detail }) => (
        <div key={label} className="grid grid-cols-[4.75rem_1fr] gap-x-3 px-4 py-3 lg:block">
          <dt className="contents lg:block">
            <span className="row-span-2 font-mono text-[15px] font-medium text-brand-text lg:block lg:text-lg">{code}</span>
            <span className="text-[13px] text-muted lg:mt-1 lg:block">{label}</span>
          </dt>
          <dd className="col-start-2 text-[15px] leading-snug text-ink lg:mt-0.5">
            {meaning}
            {detail && <span className="mt-1 block text-[13px] text-muted">{detail}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
