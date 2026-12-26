# CIN & LLPIN Checker

**Live: [cin-llpin-checker-omega.vercel.app](https://cin-llpin-checker-omega.vercel.app/)**

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs), one per line. For each one, the
page shows whether the format is valid, exactly what is wrong if it isn't, and what the number tells
you: company or LLP, listed or unlisted, state, year of incorporation and company type.

Everything runs in the browser, so the list is never sent anywhere.

This is a take-home project built for FileSure. It is not an official FileSure page.

## Run it locally

You need Node.js 24, or 22.12 or a later 22 release.

```sh
git clone https://github.com/kush-dabade/cin-llpin-checker.git
cd cin-llpin-checker
npm install
npm run dev      # development server
```

| Command | What it does |
|---|---|
| `npm test` | Run the tests |
| `npm run build` | Check types and build into `dist` |
| `npm run preview` | Serve the build locally |

Built with React, TypeScript, Vite, Tailwind CSS and Vitest. There is no backend.

## What the numbers contain

A CIN has 21 characters in six parts:

| Characters | Example | Meaning |
|---|---|---|
| 1 | `L` | `L` for listed, `U` for unlisted |
| 2–6 | `17110` | Industry code (NIC) |
| 7–8 | `MH` | State, or one Registrar of Companies (ROC) office |
| 9–12 | `1973` | Year of incorporation |
| 13–15 | `PLC` | Company type |
| 16–21 | `019786` | Registration number |

An LLPIN is three letters and four digits, such as `AAA-1234`. It is only a serial number, so it can't
show a state, a year or a listing status.

## How it decides what is valid

One question separates errors from warnings: **could a genuine number fail this check because our
knowledge is incomplete?** If not, it is an error. If so, it is only a warning.

**Invalid**

- The wrong length, or a letter where a digit belongs (or the reverse)
- A CIN that doesn't start with `L` or `U`
- A year of `0000`, or a year in the future by India's calendar
- Spaces or punctuation inside the number, or any other text on the line
- More than one number on a line

**Valid, with a warning**

- A state or company type code that isn't in our lists
- A company type whose meaning is disputed (`FLC`)
- A year before 1850, which is our own cutoff for "unusually early"
- A listed private or one-person company
- A registration number, or the digits of an LLPIN, that are all zeros

**Corrected for you**

Letter case, spaces around the number, and a missing LLPIN hyphen. The page says when it added a
hyphen. It never changes anything else: it may suggest that a letter `O` should be a zero, but fixing
it is left to you.

**Facts and guesses are kept apart.** An error states what is certain, and only characters that are
certainly wrong are highlighted. A possible cause appears separately and starts with "It looks like".

## How the code is organised

Each line goes through these steps, all in `src/identifiers`:

| Step | File | Role |
|---|---|---|
| 1. Normalize | `normalize.ts` | Makes the small corrections above |
| 2. Identify | `identify.ts` | Guesses whether a malformed line was meant as a CIN or an LLPIN |
| 3. Validate | `validate.ts` | Decides valid or invalid. It has no access to the code lists |
| 4. Decode | `decode.ts` | Adds meanings and warnings. It can't change the verdict |

`checkList.ts` runs the steps on every line, keeps the original line numbers, finds duplicates and
counts the results. It is the only function the page calls. The interface is in `src/components`.

## Where the code lists come from

We found no official MCA specification of these codes. The lists in `states.ts` and `companyTypes.ts`
are based on these guides:

- [Falconebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)
- [OFIN Legal](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)
- [CS Pratik](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained)

Where we could, we also found a real company's CIN that uses the code. Every entry records its
evidence, and a test fails if a code has fewer than two pieces. Many example CINs came from search
results for company directories, not from MCA records. Last checked on 26 December 2026.

To add a code, add an entry with its evidence to `states.ts` or `companyTypes.ts`.

## Limitations

- **It checks the format, not the register.** We found no check digit in either number, so a made-up
  number in the right format is valid here.
- **A CIN can be out of date.** It can change when a company lists, converts or moves to another state.
- **The industry code has no description.** CINs use codes from different NIC editions, and the same
  code can mean different things in each.
- **Some meanings are uncertain.** Guides disagree on `FLC`. For `GAP` and `GAT`, most say "limited by
  guarantee", but one says "general association".
- **`CG` is left out of the state list.** One guide gives it for Chhattisgarh, but every real CIN we
  found uses `CT`. A CIN with `CG` is valid, with a warning.
- **Foreign company numbers (FCRNs) and foreign LLP numbers (FLLPINs) aren't supported.**
- **With several mistakes in one number, the suggested cause may be wrong.** The verdict isn't affected.
