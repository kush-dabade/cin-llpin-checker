import { useRef, useState } from 'react'
import { ListInput } from './components/ListInput'
import { EXAMPLE_LIST } from './example'
import { checkList, type CheckResult } from './identifiers/checkList'

export function App() {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = useState<{ text: string; result: CheckResult } | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  function check(list: string) {
    const result = checkList(list)
    if (result.summary.total === 0) {
      setError('Paste at least one CIN or LLPIN, then check again.')
      setChecked(null)
      inputRef.current?.focus()
      return
    }
    setError(null)
    setChecked({ text: list, result })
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

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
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
        <div role="status" className="mt-8 text-center">
          {checked && <SummaryLine result={checked.result} outOfDate={checked.text !== text} />}
        </div>
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        A take-home project built for FileSure. Not an official FileSure page.
      </footer>
    </div>
  )
}

function SummaryLine({ result, outOfDate }: { result: CheckResult; outOfDate: boolean }) {
  const { total, valid, invalid } = result.summary
  const format = (count: number) => count.toLocaleString('en-IN')
  return (
    <>
      <p className="text-lg font-medium text-ink">
        {format(total)} checked: {format(valid)} valid, {format(invalid)} invalid
      </p>
      {outOfDate && <p className="mt-1 text-[15px]">Your list has changed. Check again to update.</p>}
    </>
  )
}
