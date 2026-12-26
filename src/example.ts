/** Shows a first-time visitor each kind of result: valid, valid with a warning, and invalid. */
export const EXAMPLE_LIST = [
  'L17110MH1973PLC019786',
  'U62013MH2023PTC411571',
  'L23109WB1973GOI028844',
  'AAA-1234',
  'L1711OMH1973PLC019786', // letter O instead of a zero
  'U72900ZZ2016PTC281055', // unknown state code
  'AAB-123', // one digit short
].join('\n')
