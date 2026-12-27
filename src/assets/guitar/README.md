# The guitars

Three real ones, recorded a note at a time, all under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

- `martin.mp3`: a 2017 Martin HD-28 dreadnought, by Jeff Learman. "026-Acoustic Guitar (steel)" in the [Discord SFZ GM Bank](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank).
- `electric.mp3`: a Fender electric, clean, through an amplifier. [Electric Guitar FSBS (clean)](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) by FreePats, version 2026-08-07.
- `spanish.mp3`: a nylon-string Spanish classical guitar. [Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html) by Roberto at FreePats, version 2019-06-18.

`martin` and `electric` share the story's tunes, page by page, through the pedals and amplifiers in `src/scripts/sound.ts`. Both are fetched when the page is idle. In the guitar chapter the PRS is heard on `electric`, the Fender on `martin` and the Yamaha on `spanish`, which is only fetched if it is picked up.

No recording of a PRS under a free licence turned up (looked for in December 2026).

`notes.json` says where each note starts and how far from true it is. All of it is written by `scripts/build-guitar.mjs`.
