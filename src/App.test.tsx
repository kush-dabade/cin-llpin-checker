import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App'

test('the page renders its heading', () => {
  expect(renderToStaticMarkup(<App />)).toContain('CIN and LLPIN checker')
})
