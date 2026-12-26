# CIN and LLPIN checker

Paste a list of Indian company (CIN) and LLP (LLPIN) numbers to check their format and see what each
one means. Everything runs in the browser.

**It checks format, not existence.** We found no check digit in either number, so a valid result does
not mean the company or LLP is registered.

## Run it

```sh
npm install
npm run dev      # development server
npm test         # tests
npm run build    # type-check and production build
```

## How it decides

| Step | File | What it can do |
|---|---|---|
| Normalize | `src/identifiers/normalize.ts` | Fix letter case, outer spaces and a missing LLPIN hyphen |
| Validate | `src/identifiers/validate.ts` | Mark as invalid, from structure and year alone |
| Decode | `src/identifiers/decode.ts` | Add meanings and warnings, never change validity |

A check is an error only if no genuine number could fail it. Anything that depends on our code lists or
our judgement is a warning, so a code missing from the lists can't cause a real company to be rejected.

## Where the code lists come from

We found no official MCA list of the state and company type codes. The lists in `states.ts` and
`companyTypes.ts` come from the guides below, plus real CINs. Every entry records its evidence, and a
test requires at least two pieces for each. Last checked on 26 December 2026.

- [Falconebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)
- [OFIN Legal](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)
- [CS Pratik](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [IncorpX](https://www.incorpx.io/blog/cin-number-format-meaning-explained)

Known uncertainties:

- **`FLC`:** guides disagree on its meaning, so the result carries a warning.
- **`GAP` and `GAT`:** most guides say "limited by guarantee", but one says "general association".
- **`CG`:** one guide lists it for Chhattisgarh, but every real CIN we found uses `CT`, so it is left out.
- **Industry code:** shown without a description, because its meaning depends on the NIC edition used.
