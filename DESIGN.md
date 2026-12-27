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

`/story` tells his story in fourteen chapters after an opening, one to a screen, along one brown line that runs sideways through all of them. It is the same page as the rest: mint, brown, green, the same two faces. What is different is that every chapter's drawing does something.

- **The line** leaves each chapter at the height it entered (`BASE` in `src/lib/line.ts`), so it never breaks between two. Every drawing is made of it, most in one stroke.
- **One tap is always enough.** It lands anywhere across the window, goes to whatever is nearest, and always changes something. Dragging is there where it makes sense. Nothing starts over: it carries on, or turns round.
- **Words** are his, and only what he has said or agreed to share. A chapter with little to say stays short.
- **Music:** "An open road", an original piece on two real steel-string guitars (`src/assets/guitar`), quiet, and fading up from nothing. The six-string starts alone, a light rhythm joins on the drive home, and a doubled twelve-string at Groww. Taps are played by the same guitar, on the beat and in the chord. Two chapters differ: the guitar one is silent until it is tapped, then strums his progression in one fixed pattern (`STRUMMING` in `src/lib/chords.ts`) until it is tapped again, and the bi one is a disco with claps. No nylon strings, keys or synths in the music itself: they were tried, and sounded like a piano.
- **The guitars** in the guitar chapter are the three he owns: a PRS SE Custom 24 (charcoal cherry burst, quilted top), a black Fender FA-125CE and a Yamaha C40 (deep reddish brown). Each has its own recording. They are illustrations, not photographs, but measured from photographs and all at one scale, so a head is the size a head is (`src/lib/guitar.ts`; a test holds the proportions). Every bird on the PRS is traced from the real one at that fret. No brand names on them. They lie as a right-handed player sees their own: neck to the left, bass strings at the bottom. This is the one drawing in full colour.
- **The chord** shows on the first four frets, marked on the neck and blown up above it, one chord at a time. Only the strings over the body move, and they lean the way the hand is going. The song is "Abhi Abhi": three lines of verse, then the chorus twice.
- **Sound** is fetched on the first press, never before, and the switch at the top turns it off for good.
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
