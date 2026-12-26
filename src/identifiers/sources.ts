/**
 * MCA has not published a CIN specification that we could find, so the code tables rest on guides
 * written by others, backed by real CINs where we found one. Last checked: 26 December 2026.
 */
export const SOURCES = {
  falconebiz: 'https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html',
  ofinlegal: 'https://ofinlegal.com/tools-calculators/cin-llpin-lookup/',
  cspratik: 'https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/',
  incorpx: 'https://www.incorpx.io/blog/cin-number-format-meaning-explained',
}

export type SourceId = keyof typeof SOURCES

export interface Evidence {
  /** Guides that list this code with this meaning. */
  guides: SourceId[]
  /** A real company's CIN that uses the code, and where we found it. */
  example?: { cin: string; url: string }
}
