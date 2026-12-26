import type { Evidence } from './sources'

export interface CompanyType extends Evidence {
  name: string
  /** Extra detail for the user. */
  note?: string
  /** Why the meaning is uncertain. Shown as a warning. */
  disputed?: string
}

/**
 * Characters 13-15 of a CIN. For GAP and GAT, cspratik says "general association" where the others
 * say "guarantee". We follow the majority.
 */
export const COMPANY_TYPES: Partial<Record<string, CompanyType>> = {
  PTC: {
    name: 'Private company',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
    example: {
      cin: 'U62013MH2023PTC411571',
      url: 'https://www.tofler.in/filesure-india-private-limited/company/U62013MH2023PTC411571',
    },
  },
  PLC: {
    name: 'Public company',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
    example: {
      cin: 'L29112PN1962PLC012276',
      url: 'https://www.cummins.com/sites/default/files/PITCodeIntimationSEFiling.pdf',
    },
  },
  OPC: {
    name: 'One-person company',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
  },
  GOI: {
    name: 'Central government company',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
    example: {
      cin: 'L23109WB1973GOI028844',
      url: 'https://www.instafinancials.com/company/coal-india-ltd-govt-of-india-undertaking-L23109WB1973GOI028844',
    },
  },
  SGC: {
    name: 'State government company',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
    example: {
      cin: 'U17111TZ1969SGC004374',
      url: 'https://www.registerkaro.in/company/tamilnadu-textile-corporation-limited-U17111TZ1969SGC004374',
    },
  },
  NPL: {
    name: 'Not-for-profit company',
    note: 'Licensed under Section 8 of the Companies Act, 2013, or Section 25 of the 1956 Act before it.',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
    example: {
      cin: 'U85300KA2021NPL151359',
      url: 'https://www.filesure.in/company/section-infin-8-foundation/U85300KA2021NPL151359',
    },
  },
  FTC: {
    name: 'Private company, subsidiary of a foreign company',
    guides: ['falconebiz', 'incorpx'],
  },
  FLC: {
    name: 'Financial lease company or foreign subsidiary',
    disputed: 'Guides disagree on what FLC means. Most say a financial lease company, but some say a subsidiary of a foreign company.',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
  },
  GAP: {
    name: 'Public company limited by guarantee',
    guides: ['falconebiz', 'ofinlegal', 'incorpx'],
  },
  GAT: {
    name: 'Private company limited by guarantee',
    guides: ['falconebiz', 'ofinlegal', 'incorpx'],
  },
  ULL: {
    name: 'Public company with unlimited liability',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
  },
  ULT: {
    name: 'Private company with unlimited liability',
    guides: ['falconebiz', 'ofinlegal', 'cspratik', 'incorpx'],
  },
}
