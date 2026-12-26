import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { checkList } from '../identifiers/checkList'
import { Results } from './Results'

const render = (...lines: string[]) =>
  renderToStaticMarkup(<Results result={checkList(lines.join('\n'), 2026)} outOfDate={false} />)

test('shows what a CIN means', () => {
  const html = render('U28192MR2026PTC473804')
  for (const fact of ['Private company', 'Unlisted', 'Maharashtra', 'ROC Mumbai-II', '2026']) expect(html).toContain(fact)
})

test('marks only the wrong character', () => {
  expect(render('L1711OMH1973PLC019786').match(/<mark[^>]*>(.*?)<\/mark>/g)).toHaveLength(1)
  expect(render('L17110MH1973PLC01978')).not.toContain('<mark')
})

test('names the code it does not recognise', () => {
  const html = render('L17110ZZ1973XYZ019786')
  expect(html).toContain('State ZZ unknown')
  expect(html).toContain('Company, type XYZ unknown')
  expect(html).toContain('Valid · 2 warnings')
})

test('shows unrecognised text as it was typed, and shortens very long lines', () => {
  expect(render('Hello')).toContain('Hello')
  expect(render('A'.repeat(100_000)).length).toBeLessThan(5_000)
})

test('draws the first 100 rows of a long list', () => {
  const html = render(...Array<string>(250).fill('AAA-1234'))
  expect(html).toContain('Showing 100 of 250')
  expect(html.match(/Limited liability partnership/g)).toHaveLength(100)
})
