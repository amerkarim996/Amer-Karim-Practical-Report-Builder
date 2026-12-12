# Amer Karim — Practical Report Builder

The physics practicals on the Thanawiya course, turned into a report you can print: the aim, the apparatus,
the steps, a table with your own readings in it, the axes to draw, the working with the numbers already in
it, the result, and the precautions that earn the marks. Written for the practical exam, where the write-up
is marked as closely as the measurement.

Live page: <https://amerkarim996.github.io/Amer-Karim-Practical-Report-Builder/>

Repo: <https://github.com/amerkarim996/Amer-Karim-Practical-Report-Builder>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## The five experiments

| Experiment | What the student measures | What comes out |
| --- | --- | --- |
| Ohm's law | current and voltage across a wire | the resistance as the slope of V against I |
| Newton's second law | acceleration against the pulling force | the mass as the slope and the friction as the intercept |
| Specific heat of a metal | masses and three temperatures | the specific heat, with the heat the water gained shown first |
| Refractive index of a liquid | real depth and apparent depth | the index as the slope of real against apparent depth |
| Density of a solid | volume and mass of several pieces | the density as the slope of mass against volume |

## What each report carries

- **The aim and the apparatus**, written out as a list rather than a sentence, because that is how the
  examiner reads it.
- **The steps**, in the order the practical is actually done, including the repetition and the averaging.
- **The table**, with the student's own readings and the headings the columns need.
- **The axes**, which quantity goes on which axis and what the slope means, which is the line most often
  left out of a school report.
- **The working**, with the numbers substituted: the heat the water gained, the slope itself, the intercept
  where it has a meaning.
- **The result**, in its unit, and **the precautions**, four per experiment, drawn from the ones that lose
  marks.

The page prints: a print stylesheet drops the input panel and the dark background, so the report comes out
on white paper with the tables intact.

## Rules the library follows

- **Two readings are the minimum for a line.** One reading is refused with a message rather than a guess.
- **A slope that contradicts the physics is refused.** A negative resistance, a mass below zero, a refractive
  index under one, a density below zero: each has its own message instead of a printed number.
- **The refractive experiment draws the line the other way round on purpose.** The readings are recorded as
  real depth then apparent depth, but the index is the slope of real against apparent, so the pair goes into
  the fit swapped. That is written in the code where it happens, because it is the sort of thing that looks
  like a bug later.

## Tests

```bash
npm test
```

Eight groups, no dependencies:

1. every experiment is written out in full: title, aim, apparatus, steps, precautions, columns and what the
   slope means, with a check that no entry is a stub
2. Ohm's law, including a 4.7 ohm resistor
3. Newton's second law, including the refusal of a falling line
4. the specific heat by the mixture method, with the heat the water gained checked separately
5. the refractive index with the swapped fit, and the density
6. the report assembled as a whole document
7. what the builder refuses instead of guessing: no experiment chosen, an unknown one, a single reading, all
   readings at the same x, a non-numeric reading, a row with the wrong number of values, a metal colder than
   the mixture, a mixture colder than the water, a negative slope
8. the library on its own in a bare context with no module around it, the page wired to the functions it
   calls, the print stylesheet present, and a check that the result and its unit share one left-to-right span

CI runs the suite on Node 18, 20 and 22, syntax-checks the library, and checks that the page still loads
`lib.js` and still calls the library.

## One expectation of mine that was wrong

I wrote a second specific-heat case expecting an answer near aluminium's 900 J/(kg K), and the arithmetic
gave 1251. The numbers were mine and the formula was right, so the case now uses a set I worked through by
hand: 0.1 kg of water at 25 degrees, 0.05 kg of metal at 100, settling at 40, gives 2093 J/(kg K).

## Files

- `lib.js` — the five experiments, the line fit and the refusals. No DOM, usable from Node.
- `index.html` — the page: a picker, a readings box and the report, with the print stylesheet.
- `test/practical-report.test.mjs` — the suite.

## Licence

MIT, Amer Karim, 2026.