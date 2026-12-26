import type { Evidence } from './sources'

export interface StateCode extends Evidence {
  state: string
  /** Set when the code stands for one Registrar of Companies office rather than the whole state. */
  roc?: string
}

/**
 * Characters 7-8 of a CIN. A state can have several codes, because codes were replaced over time and
 * some belong to one ROC office. Left out on purpose:
 * - CG for Chhattisgarh: one guide lists it, but every real CIN we found uses CT.
 * - LA for Ladakh and DH for the merged Dadra and Nagar Haveli and Daman and Diu: no guide lists them.
 */
export const STATE_CODES: Partial<Record<string, StateCode>> = {
  AN: {
    state: 'Andaman and Nicobar Islands',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  AP: {
    state: 'Andhra Pradesh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  AR: {
    state: 'Arunachal Pradesh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  AS: {
    state: 'Assam',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  BR: {
    state: 'Bihar',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  CH: {
    state: 'Chandigarh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U88900CH2026NPL046879',
      url: 'https://www.trust.fundraksha.com/company/saukha-sah-foundation-u88900ch2026npl046879',
    },
  },
  CT: {
    state: 'Chhattisgarh',
    guides: ['falconebiz', 'ofinlegal'],
    example: {
      cin: 'U27100CT2010PTC021930',
      url: 'https://www.zaubacorp.com/CG-IRON-PRIVATE-LIMITED-U27100CT2010PTC021930',
    },
  },
  DD: {
    state: 'Daman and Diu',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  DL: {
    state: 'Delhi',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  DN: {
    state: 'Dadra and Nagar Haveli',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U29306DN2019PTC005571',
      url: 'https://www.tofler.in/vitra-industries-private-limited/company/U29306DN2019PTC005571',
    },
  },
  GA: {
    state: 'Goa',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  GJ: {
    state: 'Gujarat',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  HP: {
    state: 'Himachal Pradesh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  HR: {
    state: 'Haryana',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  JH: {
    state: 'Jharkhand',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  JK: {
    state: 'Jammu and Kashmir',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  KA: {
    state: 'Karnataka',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U85300KA2021NPL151359',
      url: 'https://www.filesure.in/company/section-infin-8-foundation/U85300KA2021NPL151359',
    },
  },
  KL: {
    state: 'Kerala',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  LD: {
    state: 'Lakshadweep',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  LH: {
    state: 'Ladakh',
    guides: ['falconebiz'],
    example: {
      cin: 'U40102LH2009PTC003068',
      url: 'https://www.zaubacorp.com/LADAKH-ECO-TECH-PRIVATE-LIMITED-U40102LH2009PTC003068',
    },
  },
  MH: {
    state: 'Maharashtra',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U62013MH2023PTC411571',
      url: 'https://www.tofler.in/filesure-india-private-limited/company/U62013MH2023PTC411571',
    },
  },
  ML: {
    state: 'Meghalaya',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  MN: {
    state: 'Manipur',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  MP: {
    state: 'Madhya Pradesh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  MZ: {
    state: 'Mizoram',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  NL: {
    state: 'Nagaland',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  OD: {
    state: 'Odisha',
    guides: ['falconebiz'],
    example: {
      cin: 'U10799OD2023PTC041907',
      url: 'https://www.scribd.com/document/644976830/CompReg-13MAY2023-xlsx',
    },
  },
  OR: {
    state: 'Odisha',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U72200OR2022PTC039432',
      url: 'https://www.scribd.com/document/1043766222/April-2022',
    },
  },
  PB: {
    state: 'Punjab',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  PY: {
    state: 'Puducherry',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  RJ: {
    state: 'Rajasthan',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  SK: {
    state: 'Sikkim',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  TG: {
    state: 'Telangana',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U72200TG2015PTC101168',
      url: 'https://www.indiafilings.com/search/adp-private-limited-cin-U72200TG2015PTC101168',
    },
  },
  TN: {
    state: 'Tamil Nadu',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  TR: {
    state: 'Tripura',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
  },
  TS: {
    state: 'Telangana',
    guides: ['falconebiz'],
    example: {
      cin: 'U62013TS2024PTC188556',
      url: 'https://www.thecompanycheck.com/company/pritrics-technologies-private-limited/U62013TS2024PTC188556',
    },
  },
  UP: {
    state: 'Uttar Pradesh',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'U85300UP2018NPL104846',
      url: 'https://www.recurclub.com/company/eight-goals-one-foundation',
    },
  },
  UR: {
    state: 'Uttarakhand',
    guides: ['falconebiz', 'ofinlegal'],
    example: {
      cin: 'L24111UR1986PLC015895',
      url: 'https://org-id.guide/list/IN-MCA',
    },
  },
  UT: {
    state: 'Uttarakhand',
    guides: ['falconebiz', 'cspratik'],
    example: {
      cin: 'U21000UT2025PTC018589',
      url: 'https://www.zaubacorp.com/companies-list/state-UTTARAKHAND/pincode-248002/companytype-PTC-company.html',
    },
  },
  WB: {
    state: 'West Bengal',
    guides: ['falconebiz', 'ofinlegal', 'cspratik'],
    example: {
      cin: 'L23109WB1973GOI028844',
      url: 'https://www.instafinancials.com/company/coal-india-ltd-govt-of-india-undertaking-L23109WB1973GOI028844',
    },
  },

  // ROC offices. DC, ME, MR, UW and WR date from the ROC reorganisation of 16 February 2026.
  PN: {
    state: 'Maharashtra',
    roc: 'ROC Pune',
    guides: ['falconebiz'],
    example: {
      cin: 'L29112PN1962PLC012276',
      url: 'https://www.cummins.com/sites/default/files/PITCodeIntimationSEFiling.pdf',
    },
  },
  TZ: {
    state: 'Tamil Nadu',
    roc: 'ROC Coimbatore',
    guides: ['falconebiz'],
    example: {
      cin: 'U17111TZ1969SGC004374',
      url: 'https://www.registerkaro.in/company/tamilnadu-textile-corporation-limited-U17111TZ1969SGC004374',
    },
  },
  DC: {
    state: 'Delhi',
    roc: 'ROC Delhi-II',
    guides: ['falconebiz'],
    example: {
      cin: 'U63110DC2026PTC473258',
      url: 'https://tracxn.com/d/legal-entities/india/sitac-dc-private-limited/__ACTloZeyTMgZTUbBGD_mlRxMQo5k23N772nD7wa983M',
    },
  },
  ME: {
    state: 'Maharashtra',
    roc: 'ROC Nagpur',
    guides: ['falconebiz'],
    example: {
      cin: 'U73100ME2026PTC474531',
      url: 'https://tracxn.com/d/legal-entities/india/nmts-private-limited/__My0qmSoD5YMhQWkS7mf0W9GAUVDf7qUwplVUwCdA6iM',
    },
  },
  MR: {
    state: 'Maharashtra',
    roc: 'ROC Mumbai-II',
    guides: ['falconebiz'],
    example: {
      cin: 'U28192MR2026PTC473804',
      url: 'https://tracxn.com/d/legal-entities/india/enventil-private-limited/__9Ig2PfrKAu1__jgwzV-t86hSSiOi2M5z6Oxc0McyF-0',
    },
  },
  UW: {
    state: 'Uttar Pradesh',
    roc: 'ROC Uttar Pradesh-II',
    guides: ['falconebiz'],
    example: {
      cin: 'U85306UW2026PTC249597',
      url: 'https://tracxn.com/d/legal-entities/india/sahstc-private-limited/___l84un1vYM4-2sVME-lHhlpRLMFfsRkyiv8l03XHwZw',
    },
  },
  WR: {
    state: 'West Bengal',
    roc: 'ROC Kolkata-II',
    guides: ['falconebiz'],
    example: {
      cin: 'U46699WR2026PTC292577',
      url: 'https://tracxn.com/d/legal-entities/india/pravira-business-private-limited/__jFaC05ahGW1avaSXyGag1q0fZLmVtIpFc1AqYfvLUX4',
    },
  },
}
