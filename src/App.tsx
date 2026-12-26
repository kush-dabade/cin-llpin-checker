import { useEffect, useRef, useState } from 'react'
import { ListInput } from './components/ListInput'
import { format, Results } from './components/Results'
import { EXAMPLE_LIST } from './example'
import { checkList, type CheckResult, type Summary } from './identifiers/checkList'

export function App() {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = useState<{ id: number; text: string; result: CheckResult } | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (checked) revealResults(summaryRef.current)
  }, [checked])

  function check(list: string) {
    const result = checkList(list)
    if (result.summary.total === 0) {
      setError('Paste at least one CIN or LLPIN, then check again.')
      setChecked(null)
      inputRef.current?.focus()
      return
    }
    setError(null)
    setChecked((previous) => ({ id: (previous?.id ?? 0) + 1, text: list, result }))
  }

  function edit(newText: string) {
    setText(newText)
    setError(null)
  }

  function clear() {
    edit('')
    setChecked(null)
    inputRef.current?.focus()
  }

  function tryExample() {
    setText(EXAMPLE_LIST)
    check(EXAMPLE_LIST)
  }

  return (
    <div className="relative flex min-h-dvh flex-col font-sans text-body antialiased">
      <div aria-hidden="true" className="page-backdrop absolute inset-x-0 top-0 -z-10 h-96" />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            CIN <span className="text-brand">&amp;</span> LLPIN Checker
          </h1>
          <p className="mt-2 text-base leading-relaxed text-balance">
            Paste company and LLP numbers to find mistakes, and see each company’s type, state, year and whether it is
            listed or unlisted.
          </p>
        </header>

        <div className="mx-auto mt-6 max-w-[820px]">
          <ListInput
            text={text}
            error={error}
            inputRef={inputRef}
            onChange={edit}
            onCheck={() => check(text)}
            onClear={clear}
            onTryExample={tryExample}
          />
        </div>

        {/* Always present, so screen readers announce the summary when it appears. */}
        <div ref={summaryRef} role="status" className="mt-8 scroll-mt-5 sm:mt-10">
          {checked && <SummaryLine summary={checked.result.summary} />}
        </div>
        {checked && (
          <div className="mt-4">
            {/* A new key for each check, so filters and open rows from the last list don't carry over. */}
            <Results key={checked.id} result={checked.result} outOfDate={checked.text !== text} />
          </div>
        )}
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        A take-home project built for FileSure. Not an official FileSure page.
      </footer>
    </div>
  )
}

// Enough room for the summary, the filters and the first result.
const ROOM_FOR_RESULTS = 260

/** Scrolls to the results only when they are off screen or barely visible. */
function revealResults(summary: HTMLElement | null) {
  if (!summary) return
  const { top } = summary.getBoundingClientRect()
  if (top >= 0 && window.innerHeight - top >= ROOM_FOR_RESULTS) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  summary.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

function SummaryLine({ summary }: { summary: Summary }) {
  return (
    <>
      <h2 className="text-xl font-semibold tracking-tight text-ink">
        {format(summary.total)} checked: {format(summary.valid)} valid
        {summary.withWarnings > 0 && ` (${format(summary.withWarnings)} with ${summary.withWarnings === 1 ? 'a warning' : 'warnings'})`}, {format(summary.invalid)} invalid
      </h2>
      {summary.valid > 0 && (
        <p className="mt-1 text-[15px]">Valid means the format is right. It doesn’t confirm that the number is registered.</p>
      )}
    </>
  )
}
