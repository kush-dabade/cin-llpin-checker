import type { KeyboardEvent, RefObject } from 'react'

interface ListInputProps {
  text: string
  /** Set when the user asked to check an empty list. */
  error: string | null
  inputRef: RefObject<HTMLTextAreaElement | null>
  onChange: (text: string) => void
  onCheck: () => void
  onClear: () => void
  onTryExample: () => void
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

export function ListInput({ text, error, inputRef, onChange, onCheck, onClear, onTryExample }: ListInputProps) {
  const lineCount = countLines(text)

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      onCheck()
    }
  }

  return (
    <div>
      <div
        className={`overflow-hidden rounded-2xl border bg-white shadow-[0_8px_30px_rgb(25_40_57/0.06)] transition-shadow focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15 ${error ? 'border-invalid' : 'border-gray-300'}`}
      >
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line bg-panel px-4 py-1 sm:px-5">
          <label htmlFor="identifiers" className="text-[15px] font-medium text-ink">
            One CIN or LLPIN per line
          </label>
          {text === '' ? (
            <button
              type="button"
              onClick={onTryExample}
              className="-mr-3 min-h-11 shrink-0 cursor-pointer rounded-lg px-3 text-[15px] font-medium text-brand-text hover:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand"
            >
              Try an example
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-1 text-sm text-muted">
              <span className="tabular-nums">
                {lineCount.toLocaleString('en-IN')} {lineCount === 1 ? 'line' : 'lines'}
              </span>
              <button
                type="button"
                onClick={onClear}
                className="-mr-3 min-h-11 cursor-pointer rounded-lg px-3 font-medium text-brand-text hover:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <textarea
          ref={inputRef}
          id="identifiers"
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={7}
          wrap="off"
          placeholder={'L17110MH1973PLC019786\nAAA-1234'}
          spellCheck={false}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          aria-invalid={error !== null}
          aria-describedby={error ? 'input-error' : undefined}
          className="block min-h-32 w-full resize-y px-4 py-3.5 font-mono text-base leading-6 text-ink outline-none placeholder:text-gray-500 sm:px-5"
        />

        <div className="flex flex-col gap-3 border-t border-line p-3 sm:flex-row sm:items-center sm:justify-between sm:pl-5">
          <p className="px-1 text-sm text-muted sm:px-0">Your list never leaves your browser.</p>
          <div className="flex items-center gap-3">
            <kbd className="hidden font-sans text-sm text-muted sm:pointer-fine:inline">
              {isMac ? '⌘ Enter' : 'Ctrl + Enter'}
            </kbd>
            <button
              type="button"
              onClick={onCheck}
              className="min-h-12 w-full cursor-pointer rounded-lg bg-brand-strong px-8 font-semibold text-white transition-colors hover:bg-brand-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
            >
              Check identifiers
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p id="input-error" role="alert" className="mt-3 px-1 text-[15px] text-invalid">
          {error}
        </p>
      )}
    </div>
  )
}

function countLines(text: string): number {
  return text.split(/\r\n|\r|\n/).filter((line) => line.trim() !== '').length
}
