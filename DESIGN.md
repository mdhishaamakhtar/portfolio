# Design

hishaam.dev is a single page on mint with warm brown headings and green links. The hierarchy is simple: headings are serif, body is sans. Cormorant Garamond sets the name, the introduction under it, and the names of sections, jobs and projects. Ysabeau Office sets everything that is read at length. Christian Thalmann drew both faces on the same Garamond skeleton, so they share their proportions.

## Palette

| Token             | Value                         | Use                                           |
| ----------------- | ----------------------------- | --------------------------------------------- |
| `--bg`            | `#e3fcec`                     | Page background (mint)                        |
| `--brown`         | `#7f5539`                     | Name, section and entry names                 |
| `--green`         | `#386641`                     | Links                                         |
| `--green-deep`    | `#24502f`                     | Link hover                                    |
| `--ink`           | `#2d2d2d`                     | Body text and emphasis                        |
| `--quiet`         | `#66594e`                     | Notes: dates, stacks, secondary lines         |
| `--hairline`      | brown at 28%                  | The rule above each section and the colophon  |
| `--hairline-soft` | brown at 14%                  | The rule between entries in Work and Projects |
| `--bi-1..3`       | `#d60270` `#9b4f96` `#0038a8` | The bi-flag rule under the name               |

Light only.

## Type

- **Cormorant Garamond** 500 and 600, with italics, through the `.serif` class. Old-style figures.
  - Name: `min(4.5rem, 100cqi / 7.8)`, 500, tracking -0.02em, one line. It fills the line on a phone and stops at 72px on a wide screen. The 7.8 is the name's width in ems; measure it again if the name, weight or tracking changes.
  - Introduction (`.lede`): `clamp(1.375rem, 1.15rem + 1vw, 1.75rem)`, 500, line height 1.35, ink, at most 32ch a line. One plain sentence; it supports the name and does not compete with it.
  - Section names: `clamp(1.75rem, 1.4rem + 1.4vw, 2.125rem)`, 500 italic, brown.
  - Entry names: `clamp(1.5rem, 1.3rem + 0.8vw, 1.75rem)`, 600, brown. Project taglines sit under them in italic.
  - Not for running text. About and Contact are body, so they are in the sans.
- **Ysabeau Office** 400 and 600, with a 400 italic (a separate font entry, `--font-sans-italic`, used only by About's quoted line), for everything that is read at length: About, the work and project descriptions, the lists, the notes, Contact. It keeps Garamond's small x-height, so body text is `clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)` (18px on phones, 20px on laptops) at line height 1.55. Notes are 0.875em in the quiet colour. About's first paragraph is 1.3em, with its quoted line in brown italic.
- **Noto Nastaliq Urdu** for the word حرف beside Harf Studios, and for its three letters in the notes there. The font file holds only those letters.

## Layout

Three columns on a page up to 76rem wide: a rail, the body, and notes.

- **Rail** (`--rail`, 12 to 16.5rem, from 62rem up): the portrait, and each section's name, which stays in view (`position: sticky`) while its section scrolls past.
- **Body:** everything to read starts on one vertical line, the content's left edge, from the name to the email address. Running text stops at 70ch.
- **Notes** (`--notes`, 13.5rem, from 40rem up): roles and dates, links, stacks, where an article appeared. Names are plain text; an entry's links live in its notes.
- Below 62rem the rail folds away and section names sit above their content. Below 40rem the notes fold under the body (for a job, between its name and its story).
- **Row of sections:** from 62rem up, the main sections as a plain row that starts on the content's edge and stays at the top of the window (`position: sticky`, 3.75rem tall, `--bar`). The page fades out under it through a short strip of solid mint with a fading mask, with no rule. (A gradient to transparent mint was blended a few shades off the page and showed as a band.) The current section is deep green and underlined (`aria-current`). Section names in the rail and jumps stop below it. Phones and tablets have no navigation: a menu button was tried there, alone in a top bar and then on the bi rule's line, and the owner dropped it both times as not belonging.
- **Index of projects:** from 62rem up, in windows at least 34rem tall, the projects' names stand under "Projects" in the rail and stay in view with it. Cormorant in the quiet colour, 1.0625em; the one being read is deep green and underlined, as in the row at the top. A jump lands the project's name level with the word "Projects". Each name is also an anchor (`/#hatch`) at every size.
- **Harf's letters:** under Harf's notes, ح ر ف at 1.875rem in brown, right to left, each over its name, with a line saying they join to make harf. On a phone they follow the story.
- **Opening:** the portrait fills the rail (3:4, 0.5rem corners, a hairline edge and a soft brown shadow). Beside it: the name, the bi rule, the introduction and the links. From 62rem up that block is exactly as tall as the photo: the top of the name's capitals is level with the photo's top edge, the links stand on its bottom edge, and the introduction is centred in the space between. The name is pulled left by 0.04em so the M's stem, not its serif, sits on the content's edge. On a tablet the portrait moves to the right at 12rem. On a phone the name and bi rule run full width, the photo (6.5rem) stands beside the introduction, and the links run full width beneath.
- **Sections:** a hairline across the page, then the name and content, `clamp(3.5rem, 8vw, 6rem)` apart.
- **Work and Projects:** entries separated by a soft hairline.
- **Writing, Elsewhere, Certifications, Test Scores:** rows of a title (600) and, where there is one, a line about it, with a note beside.
- **Education:** the degree only, set as an entry like a job: the school as the name, the degree beneath, the year and grade in the notes.
- **Contact:** a sentence, then the email address on its own line at the same size.
- **Order:** About, Education, Work, Projects, Research, Writing, Certifications, Test Scores, Elsewhere, Contact.

## Details

- **Bullets:** a 0.625rem by 1px brown dash. From 62rem up it hangs in the gap beside the rail, so the text stays on the content's edge; the owner tried it inside the margin and preferred it hanging. On smaller screens the dash starts on the edge and the text is indented 1.375rem.
- **Links:** green with a solid green underline (1px, offset 0.2em), deep green on hover and on tap, instantly. The list of sections at the top is ink, underlined on hover.
- **Bi rule:** three 2px stripes, 3.25rem wide, beside "Bi, and proud of it." in italic Cormorant under the name.
- **Colophon:** italic Cormorant in the quiet colour; the © line first, the disclaimer last.
- **404:** his name, a serif heading, the way home (see Easter Eggs) and the colophon.

## Motion

Almost none: no entrance effects and no smooth scrolling. Two things move, both in answer to the reader. The Easter eggs below may move as well, because a visitor set them off.

- **Jumping to a section** from the list at the top, or to a project from the index in the rail. An instant jump gives no sense of having travelled, and scrolling the whole way smears the page past. So the page cuts to 200px short of the section and eases the rest into place over 450ms with a strong ease-out (`1 - (1 - t)^5`), from the direction it came. Any wheel, touch, key or press takes over at once. With reduced motion it is a plain jump. The script is at the foot of `index.astro`.
- **The underline** in both lists fades in over 150ms, on hover and when its section becomes the current one. Two IntersectionObservers do the watching, so nothing runs while the page scrolls.

## Easter Eggs

The page shows and hints at none of these until they are set off: no pointer cursor, no focus stop, no styling. A recruiter sees the page described above. Each works on a laptop and on a phone.

| Egg                 | On a laptop                                                            | On a phone                  | What happens                                                                                                                                                                              |
| ------------------- | ---------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **harf**            | Type "harf", or click حرف beside Harf Studios three times              | Tap حرف three times         | ح, ر and ف slide together, right to left, and become the joined word, large and brown. It is set as a word, so the letters take their joined shapes.                                      |
| **flap**            | Type "flap", or click the name Stochastick three times                 | Tap Stochastick three times | A small bird hops over candlesticks that rise from a rule. Typed, it picks the rule above Projects if that is in view, or else the nearest to the middle; tapped, the nearest to the tap. |
| **Journeys**        | `journeys.flush()` in the console, or click the name Groww three times | Tap Groww three times       | Sixty minutes in a row empty until five are left. The console tells the same story in text.                                                                                               |
| **Selection**       | Select text                                                            | Long-press text             | Each new selection takes the next stripe of the bi flag, at 36%, which keeps the ink above 4.5:1.                                                                                         |
| **Hatch**           | Stay for five minutes                                                  | The same                    | A line in the colophon's voice arrives at the foot of the window and leaves after ten seconds.                                                                                            |
| **404**             | Any wrong address                                                      | The same                    | A chain of links home, after Iris: `/hach`, Hatch, Projects, Home. It matches the path to real sections and projects by edit distance.                                                    |
| **Console, robots** | Open the console, or read `/robots.txt`                                | `/robots.txt`               | A hello.                                                                                                                                                                                  |

- **Drawing:** transform and opacity only, `aria-hidden`, `pointer-events: none`, and removed afterwards. harf and Journeys lay a sheet of the page's own mint over the window (97%); scrolling, a press or Escape takes it away. The bird keeps to the empty space above its rule. The drawing code is fetched only when an egg is set off.
- **Hatch's line** is the one that can be read and clicked, so it is a polite status with a link, and it stays while hovered or focused. The time it is due is kept in `sessionStorage`, so a reload or another page doesn't put it off, and it comes once a visit. If it falls due in a background tab it waits for the visitor to come back, and says so.
- **Reduced motion:** the finished word, the chart with the bird above it, and the finished row of minutes appear and go, without moving.
- **Taps:** three within 450ms of each other, in one place. A finger that moves, holds or scrolls doesn't count.
- **Where:** words in `src/data/eggs.ts`, logic in `src/lib/eggs.ts`, `hatch.ts` and `way-home.ts`, drawing in `src/scripts/`.

## My Story

`/story` tells his story in sixteen chapters after an opening, one to a screen, along one brown line that runs sideways through all of them. It is the same page as the rest: mint, brown, green, the same two faces. What is different is that every chapter's drawing does something.

- **Hairlines, and nearly no colour.** Drawings are brown hairlines, with green for whatever is alive. The bi ribbons and the guitars are the only full colour, on purpose. One idea to a drawing, in as few strokes as say it. They earn attention by size and by how they move, never by detail, fills or scenery.
- **The line** leaves each chapter at the height it entered (`BASE` in `src/lib/line.ts`), so it never breaks between two. Every drawing is made of it, most in one stroke, and the line changing shape is the theme.
- **Moving on:** the browser's own smooth scroll, with the next drawing starting as it sets off, so the line runs out of one page and into the next without a stop, and is finished on arrival. The owner is happy with these speeds, and with how the drawings swing and settle: don't retune them.
- **Size:** a drawing takes all the room the words leave above the line. A phone shows the middle 600 of its 800 units, so whatever matters stays between 100 and 700 (a test holds this).
- **A tap lands anywhere** on the page that isn't a link or a button, and does the next thing, always in the same order, then comes round again. The one exception is a name on a drawing (the projects, the teams, the channels), which goes straight to what it names. The drawing answers at once, a green ring shows where it landed, and quick taps hurry it along. Space and Enter do the same. The car, the book and the birches can also be moved by hand.
- **Words** are his, and only what he has said or agreed to share. His politics are mentioned, never described.
- **The order:** four chapters of childhood (curiosity first, then music), college, work, one about people, then what he makes. "Still asking why" answers "Why?": the same drawing and the same tune, with others joining. "The guitar, again" answers "Then it got loud".
- **Music is only ever an answer to a tap.** Nothing plays by itself, on any page. One tap plays one phrase, about a second, and it stops (`src/lib/score.ts`). Tapping on never restarts it or piles up: each tap adds a note in the chord, on the next sixteenth, and the tune carries on, with another guitar joining, until just after the last tap. Two guitars play them, an acoustic and an electric: some pages are one's, some the other's, a few both. It goes under the drawing, never over it: quiet, low, slow and warm, two notes to a phrase over a soft bass (tests hold the count and the range), strings brushed with the thumb and nothing chirpy. Each chapter has its own tune, key and pace, and its own setting of the guitar (`Instrument` in the score, built in `scripts/sound.ts`). **Every page is as loud as every other**, to within a decibel or two, except the two whose point is to be loud: "Then it got loud", and "The guitar, again", where his three guitars match each other. A page's `level` in the score is measured, not guessed, and has to be measured again if its notes or its sound change. No nylon strings, keys or synths. A few taps have a sound of their own as well (leaves, paper, bricks, water, claps).
- **The guitar chapter** strums one bar of "Abhi Abhi" to a tap, in one fixed pattern (`STRUMMING` in `src/lib/chords.ts`), and the next bar with the next.
- **The guitars** in it are the three he owns: a PRS SE Custom 24 (charcoal cherry burst over flamed maple), a black Fender FA-125CE and a Yamaha C40 (amber, with a black edge). Each has its own recording. All three are drawn from photographs of his own: the C40's ring is counted star for star (`src/lib/rosette.ts`). The PRS's knobs and switch show how it is set, and turning them changes what is heard. They are illustrations, not photographs, but measured from photographs and all at one scale, so a head is the size a head is (`src/lib/guitar.ts`; a test holds the proportions). Every bird on the PRS is traced from the real one at that fret. Its body, the scoop in its treble horn and everything on it are traced from the photograph, straightened by the spacing of its frets. Its top and the face of its head are pictures, the only ones here, but made ones: `scripts/build-flame.mjs` lights a rippled sheet and stains it. The stripes and where each colour starts are off the photograph, but it is darker than the photograph, with the depth of a quilt, and the fretboard is darker too: he likes both that way. The head of his own is plain red, and he prefers it with the burst. No brand names on them; the labels inside say only the model. They lie as a right-handed player sees their own: neck to the left, bass strings at the bottom.
- **The chord** shows on the first four frets, marked on the neck and blown up above it, one chord at a time. Only the strings over the body move, and they lean the way the hand is going. The song is four lines of verse, each home to D and the fourth a repeat of the third, then the chorus twice, starting on B minor.
- **Hierarchy:** the title, then the words, then the drawing. What the drawing says is in the middle under it, a name in serif and a line. At the foot, Start and then Back stand under the words on the left, and the count and Next at the right, all in one style.
- **Sound** is fetched when the page is idle, so the first tap can be heard, and not at all if the switch at the top is off or the visitor is saving data.
- **Who knows:** there is one drawing. Each scribble melts into it and it becomes a fuller scene.
- **Reduced motion:** everything arrives where it was going at once.

## Social Card and Icons

- **OG card** (`/og.png`, 1200×630): the intro on mint, with the brown name over two lines, the bi rule with its line, the intro sentence, the URL as a green link, and the portrait on the right with rounded corners and a soft shadow.
- **Favicon:** a brown Cormorant "H" on a mint tile with a faint brown edge and the bi stripes beneath. It is drawn as paths, and every raster icon is cut from it.

## Rejected Directions

Don't revisit these:

- A Mughal album page (arches, gold flecks, manuscript ruling).
- An engineering computation pad (grid paper, title block, mono labels).
- Dark mode, and an all-green palette without the brown.
- Atkinson Hyperlegible Next and Inclusive Sans for body text: both draw every zero with a slash, which made the dates and figures read as technical.
- Setting About in the serif. Running text is sans; the serif is for headings, names and the introduction.
- The opening sentence as a 72px headline with the name as a small masthead: it read as a cliché and too big.
- A menu on phones, whether alone in a top bar or on the bi rule's line.
- An oversized email address in Contact.
- For the story: a wall of tilted posters in clashing faces, a radio that names songs it can't play, and a list of everything he might do next.
- For the story: music that plays on its own under the page, taps that go to whatever is nearest, and filled or colourful drawings.
