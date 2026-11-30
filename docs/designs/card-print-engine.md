# Card and print engine

*   **Author:** José Luis Zapata
*   **Status:** Approved and implemented
*   **Date:** 2026-11-30

--------------------------------------------------------------------------------

## Overview

Shelf Shuffler turns a BoardGameGeek (BGG) collection into a deck of printed
cards, one card per game. You pick games in the app, print the cards, cut them
out, and keep them as a deck that you can shuffle to choose what to play.

This design replaces the card component and the print path. The app generates a
PDF file with exact page dimensions instead of printing a web page. Each sheet
holds eight cards. Every sheet of card fronts is followed by a sheet of card
backs, so the file prints double-sided. You choose the paper, and you choose
the back: a color pattern, a black-and-white line-art pattern, or no back.

A PDF fixes the page size inside the file, so the layout no longer depends on
the browser's print settings. You still print the PDF, and a print dialog can
still shrink it with a "fit to page" option. Each front sheet carries a 100 mm
ruler: if the ruler doesn't measure 100 mm, the printout was scaled.

### The existing app

*   The page has a sidebar, a library list, and a workspace.
*   The **sidebar** has five on-off switches: **Title**, **Designer**,
    **Artist**, **Weight**, and **Description**. Each switch shows or hides
    that part on every card. It also has the button that starts printing.
*   The **library list** shows the games in your BGG collection. Clicking a
    game selects it. Clicking the plus button on a game adds it to the deck.
*   The **deck** is the list of games to print. A React context named the
    print context holds it (`src/lib/contexts/print-context.tsx`).
*   The **workspace** shows the card for the selected game as a preview.
*   The **normalizer** (`src/lib/normalizer.ts`) converts a BGG API response
    into the app's `NormalizedGame` object. The **cache** (`src/lib/cache.ts`)
    stores those objects in the browser's local storage.
*   The app has no login. It stores your BGG username in local storage.

All of this stays, except the card in the workspace and the print path.

### Terms

Poker size
:   The card size, 63.5 mm × 88.9 mm (2.5 in × 3.5 in).

Cut line
:   Where the blade goes. The four cut lines of a card are its edges.

Cut mark
:   A short thin line printed on a cut line, outside the cards, that shows
    where to cut.

Bleed
:   Artwork that extends 1.5 mm past each cut line. If a cut lands slightly
    off, the blade still passes through printed color and not blank paper.

Bleed rectangle
:   A card plus its bleed: 66.5 mm × 91.9 mm.

Gutter
:   The 3 mm gap between two neighboring cards on a sheet.

Duplex
:   Double-sided printing. A duplex printer turns the sheet over its long
    edge or its short edge to print the second side.

Jack
:   The six-pointed playing piece from the game of jacks, called "matatena"
    in Mexican Spanish. La Matatena is the brand that publishes Shelf
    Shuffler, and its icon is a jack.

Weight
:   BGG's community rating of how complex a game is, from 1 (light) to 5
    (heavy).

Spike
:   A throwaway experiment that answers one technical question by
    measurement. The spikes behind this design are summarized in
    [Measurements](#measurements). Their code isn't in the repository.

## The problem

The existing print path produces cards that are hard to cut and hard to read.
These findings were measured on the existing code with headless Chrome:

*   The sheet has no top margin, so the top row of cards starts at the paper
    edge, where printers can't print.
*   Cards have 6.5 mm gaps sideways and no gap vertically. The two vertical
    cut guides sit in the middle of the gaps instead of on the card edges.
*   The page size is fixed to A4. When the paper size doesn't match, Chrome
    shrinks the sheet without warning. In the spike, cards came out 3% to 6%
    undersized.
*   The description is 8 px (6 pt) white italic text over the artwork. The
    credits are 7 px (5.25 pt).
*   The description is cut at 200 characters, in the middle of a word.
*   Artwork is requested at about 114 dots per inch (dpi) for the printed size.
*   The print sheet is rendered in a hidden container, so you can't see it
    before you print. Two sheets always produce a third, blank page.
*   There are no card backs.

The solution has four parts:

1.  A pure geometry module that computes where everything goes on a sheet, in
    millimeters.
1.  A card front and a card back drawn as PDF components.
1.  A PDF document that interleaves front sheets and back sheets.
1.  An on-screen preview that draws a PDF built from the same card component.

## Goals

*   Every card in the PDF measures 63.5 mm × 88.9 mm, with every edge within
    0.1 mm of its computed position. An automated test checks this.
*   The same layout works on Letter and A4 paper, in landscape, with eight
    cards per sheet.
*   Front and back sheets line up when printed double-sided, whichever edge
    the printer flips on.
*   A cutting error of up to 1.5 mm in any direction doesn't leave blank paper
    or an uneven border on a card front.
*   A duplex shift of up to 1.5 mm keeps the back pattern edge to edge.
*   A shift plus cutting error of up to 5 mm in total leaves no blank paper
    on a card back. The exception is the left and right outer edges on
    Letter, where a printer with the assumed 6.35 mm margin can only print
    1.85 mm past the cut line.
*   No card text is smaller than 6.5 pt (2.3 mm), except the 5.5 pt maker's
    mark.
*   The card description ends at the end of a sentence. When the first
    sentence alone doesn't fit, it ends at a word boundary with an ellipsis.
*   The whole game cover is always visible, whatever its shape. Nothing is
    cropped.
*   Artwork prints at 300 dpi or more when the source image is large enough.
*   The preview and the printed card come from the same component.

## Non-goals

*   Translating game descriptions. BGG provides descriptions in English only.
    The card shows the English text in both UI languages. The **Description**
    switch hides it.
*   Card sizes other than poker size, and paper sizes other than Letter and
    A4.
*   Rounded corners. The cut is a straight rectangle. Text stays 3.5 mm inside
    the cut line, so a corner-rounding punch doesn't clip it.
*   Chinese, Japanese, and Korean characters in titles. See
    [Fonts and text](#fonts-and-text).
*   Custom card back artwork.
*   Uploading a BGG collection export file.
*   Printing from phones. The preview and download target desktop browsers.
*   Removing the leftovers of the old login: the `@supabase/*` packages,
    `src/lib/supabase.ts`, `src/components/auth-modal.tsx`,
    `supabase_migration.sql`, the `auth` translation strings, and the `email`
    property of the settings dialog. They stay in place, unused.

## Open questions

None. The four questions from the first draft were answered by measurement.
The answers are in [Measurements](#measurements).

One check can't be automated: a printed, double-sided sheet. It is the last
item in the [verification plan](#verification-plan).

## Critical user journeys (CUJs)

### CUJ 1: Preview a card

*   **Given**: You entered a BGG username and the library list shows your
    games.
*   **When**: You click a game in the list, then turn the **Description**
    switch off.
*   **Then**: The workspace shows the card front for that game. After you turn
    the switch off, the preview redraws without the description, and the
    artwork grows to fill the space. The previous image stays visible until
    the next one is ready.

### CUJ 2: Download a deck and print it double-sided

*   **Given**: Your deck has 11 games, the paper setting is **Letter**, and
    **Card back** is **Color**.
*   **When**: You click **Download PDF**.
*   **Then**: The sidebar shows progress while artwork loads. The browser
    downloads one PDF file with four landscape Letter pages: fronts 1 to 8,
    backs, fronts 9 to 11, backs. You print it double-sided at 100% scale.
    The ruler on the front sheet measures 100 mm. When you hold a sheet to the
    light, the backs sit behind the fronts.

### CUJ 3: Print on A4

*   **Given**: Your deck has eight games.
*   **When**: You change the paper setting to **A4** and click **Download
    PDF**.
*   **Then**: The PDF pages measure 297 mm × 210 mm. The cards are the same
    size as on Letter, and the grid is centered on the page.

### CUJ 4: Print on a black-and-white printer

*   **Given**: Your deck has eight games.
*   **When**: You set **Card back** to **Line art** and click **Download
    PDF**.
*   **Then**: The back sheet has outlined jacks in black on white, with no
    color and no solid areas. With **Card back** set to **None**, the PDF has
    front sheets only.

### CUJ 5: A game has no artwork

*   **Given**: Your deck includes a game with no image on BGG, or the image
    fails to load.
*   **When**: You click **Download PDF**.
*   **Then**: The PDF is still generated. That card shows a plain brand-purple
    block where the artwork goes. A message reports how many images failed.

### CUJ 6: Download a large deck

*   **Given**: Your deck has 250 games.
*   **When**: You look at the sidebar.
*   **Then**: Instead of one button, the sidebar shows two: **Part 1 · cards
    1–240** and **Part 2 · cards 241–250**. Clicking a button generates and
    downloads only that part.

## Technical plan (architecture)

### Data flow

```mermaid
flowchart TD
    Deck["Deck of games (print context)"] --> Gen["generate.ts"]
    Settings["Settings: paper, card back, five switches"] --> Gen
    Gen --> Prep["prepare.ts: fit text to the card"]
    Gen --> Img["images.ts: load artwork"]
    Img --> Opt["/_next/image (same origin)"]
    Opt --> BGG["BGG image host"]
    Gen --> Doc["DeckDocument (PDF components)"]
    Geo["geometry.ts: positions in mm"] --> Doc
    Pattern["back-pattern.ts: jack positions"] --> Doc
    Doc --> Blob["PDF blob"]
    Blob --> Download["File download"]
    Game["Selected game"] --> Preview["CardPreview"]
    Preview --> Prep
    Preview --> Img
    Preview --> Front["CardFront (same component as the deck)"]
    Front --> Canvas["One-card PDF drawn on a canvas"]
```

PDF generation runs in the browser. Nothing is uploaded to a server.

### Libraries

Library | Role | Loaded
:------ | :--- | :-----
`@react-pdf/renderer` | Builds the PDF from React components with flex layout. Wraps text and embeds fonts. | On first preview
`fontkit` | Measures text with the real font, to fit descriptions. Already installed as a dependency of `@react-pdf/renderer`, at the same version. | On first preview
`pdfjs-dist` | Draws the one-card preview PDF on a `<canvas>`. | On first preview
`vitest` | Runs the tests. Development only. | Never in the app
`mupdf` | Rasterizes PDFs in the measurement tests. Development only. | Never in the app

The three runtime libraries are loaded with dynamic `import()` inside browser
code, never at the top of a module that the server renders.

### Measurements

All figures come from spikes run on one Mac, in Chrome, on November 30, 2026.

**Placement accuracy.** The same test sheet was drawn three ways. Each PDF was
rasterized at 20 pixels per millimeter and the card boxes were located.

Method | Card size measured | Largest edge error
:----- | :----------------- | :-----------------
`@react-pdf/renderer` | 63.5 mm × 88.9 mm | 0.00 mm
`pdf-lib` | 63.5 mm × 88.9 mm | 0.00 mm
Chrome print, correct settings | 63.45 mm × 88.85 mm | 0.15 mm
Chrome print, wrong paper size | 59.7 mm to 61.8 mm wide | 12.2 mm to 16.7 mm

**In the app.** A test page inside the Next.js 16 app built real PDFs in the
browser, with Montserrat, BGG artwork through the image optimizer, and vector
card backs. All of it worked with no console errors.

Deck | Pages | Artwork load | PDF build | File size | Memory in use
:--- | :---- | :----------- | :-------- | :-------- | :------------
8 cards | 2 | 0.6 s | 0.3 s | 0.9 MB | 89 MB
96 cards | 24 | 6.0 s | 2.1 s | 15.6 MB | 218 MB
96 cards, no backs | 12 | cached | 0.4 s | 15.0 MB | 107 MB
240 cards | 60 | 10.6 s | 4.6 s | 35.3 MB | 404 MB
480 cards | 120 | 14.7 s | 9.0 s | 61.3 MB | 405 MB

*   Vector backs cost about 1.7 s and 0.6 MB per 96 cards. They don't need to
    be replaced with an image.
*   A one-card preview takes 11 ms to 19 ms to build as a PDF and 64 ms to
    77 ms to draw on a canvas with `pdfjs-dist`.

**Title characters.** In a 2,191-game collection, eight titles (0.4%) contain
a character that Montserrat lacks. All eight are Chinese or Japanese. When
the PDF library meets such a character, it prints unrelated symbols in a
different font.

**Description fit.** 200 real descriptions were fitted with the algorithm in
[Description fitting](#description-fitting), then drawn with the PDF library.
None exceeded the line limit, and the library changed none of the text.

Line limit | End at a sentence | End with an ellipsis
:--------- | :---------------- | :-------------------
4 | 160 (80%) | 40
5 | 183 (91.5%) | 17
6 | 195 (97.5%) | 5

A fixed budget of 150 characters, which the first draft proposed, overflowed
four lines for nine of the 200.

**Artwork host.** `cf.geekdo-images.com` sends no cross-origin header, so the
browser can't read images from it directly. Through the image optimizer, a
request with `Accept: image/jpeg,image/png` returned a PNG, 828 pixels wide.
In the 2,191-game collection, every image was a JPEG or a PNG.

### Sheet geometry

`geometry.ts` is a pure module with no dependency on React or the PDF library.
All values are in millimeters. The origin is the top-left corner of the sheet.

Fixed values:

Value | Size
:---- | :---
Card | 63.5 mm × 88.9 mm
Grid | Four columns, two rows
Gutter | 3 mm
Bleed | 1.5 mm on every side
Letter, landscape | 279.4 mm × 215.9 mm
A4, landscape | 297 mm × 210 mm
Assumed unprintable margin | 6.35 mm on every paper edge

The grid is 263 mm × 180.8 mm and is centered on the sheet. That gives these
distances from the paper edge:

Paper | Card edge, left and right | Bleed edge, left and right | Card edge, top and bottom
:---- | :------------------------ | :------------------------- | :-----------------------
Letter | 8.2 mm | 6.7 mm | 17.55 mm
A4 | 17 mm | 15.5 mm | 14.6 mm

The gutter is twice the bleed, so the bleeds of two neighboring cards meet in
the middle of the gutter and never overlap.

**Printable margin.** Home printers can't print close to the paper edge. This
design assumes they can print everything that is 6.35 mm (0.25 in) or more
from every edge. Every card, every bleed rectangle, and the ruler with its
ticks and label lie inside that area on both papers. A test checks it. On a printer with a larger
margin, the outer bleed on Letter is clipped first. The cards are clipped
only when the margin exceeds 8.2 mm.

**Cut marks.** There are 44 marks. All 44 are drawn on every front sheet,
including a partly filled one. Every mark lies on a cut line and is drawn only
where the paper is waste: the gutters, and the strip outside the outer cards.

*   For each of the eight vertical cut lines: one mark above the grid, one
    below the grid, and one across the horizontal gutter. That is 24 marks.
*   For each of the four horizontal cut lines: one mark left of the grid, one
    right of the grid, and one across each of the three vertical gutters. That
    is 20 marks.
*   A mark outside the grid starts at the card corner and extends 4.5 mm
    outward. A mark in a gutter spans the 3 mm gutter.
*   On Letter, the left and right outside marks end 3.7 mm from the paper
    edge, so a printer with a 6.35 mm margin prints only the inner 1.85 mm of
    them. The gutter marks on the same cut lines are unaffected.
*   Each mark is drawn twice: a 0.9 pt white line under a 0.3 pt black line.
    The white edge keeps the mark visible over dark artwork.
*   Back sheets have no cut marks. You cut from the front. After a duplex
    shift, marks on the back would disagree with the front.

**Calibration ruler.** Every front sheet has a ruler below the grid:

*   A 100 mm horizontal line, 0.3 pt, black, centered horizontally.
*   Its vertical position is 6.5 mm below the bottom bleed edge. That is
    9.55 mm above the bottom paper edge on Letter and 6.6 mm on A4.
*   Eleven ticks, one every 10 mm, each 2 mm tall, pointing up from the line.
*   A 7 pt label that starts 2 mm right of the line's end. The bottom of its
    text sits on the line, so the label shares the 2 mm band of the ticks and
    nothing extends below the line. The text is `100 mm · Letter · 100%` or
    `100 mm · A4 · 100%`. It names the paper the file was made for and has no
    translated words.

**Back field.** On a color back sheet, one brand-purple rectangle covers the
grid plus 5 mm on every side. A line-art back sheet has no field, because its
background is white paper.

**Card order.** Cards fill the sheet left to right, then top to bottom. Empty
slots on the last front sheet are left blank.

The module's interface:

```ts
type PaperId = "letter" | "a4";
interface Rect { x: number; y: number; w: number; h: number }
interface Line { x1: number; y1: number; x2: number; y2: number }

interface SheetLayout {
  paperId: PaperId;
  paper: { w: number; h: number };
  bleed: number;
  cards: Rect[];        // Eight cut rectangles, in card order.
  cutMarks: Line[];     // 44 lines.
  ruler: {
    x: number; y: number; length: number;
    tickSpacing: number; tickHeight: number;
    labelX: number; labelY: number;   // Left end of the label's baseline.
    label: string;
  };
  backField: Rect;
}

const CARD: { w: number; h: number };
const BLEED: number;
const GUTTER: number;
const PRINTABLE_MARGIN: number;
const CARDS_PER_SHEET: number;    // 8

function layoutSheet(paper: PaperId): SheetLayout;
function chunk<T>(items: T[], size: number): T[][];
```

### Double-sided output

Pages alternate: front sheet, back sheet, front sheet, back sheet.

A back sheet always draws all eight backs, even when the front sheet is partly
filled. The grid is centered and all backs are identical, so a back sits
behind every front whether the printer flips the paper on its long edge or its
short edge. The cost is some ink on the last back sheet.

Home printers shift the second side by 1 mm to 2 mm. Two things absorb the
shift:

*   The jack pattern of each back covers its bleed rectangle, 1.5 mm past
    every cut line. Between neighboring cards, the next card's pattern
    continues across the gutter.
*   The back field covers 5 mm past the outer cards in plain brand purple. A
    larger shift on an outer edge shows purple without jacks, not blank
    paper.
*   On Letter, the back field's left and right edges are 3.2 mm from the
    paper edge. A printer with a 6.35 mm margin prints the field only to
    1.85 mm past the outer cut lines there. A4 and the top and bottom edges
    of both papers have the full 5 mm.

The line-art back needs no back field: its background is unprinted paper, so
a shift can't expose anything.

When **Card back** is **None**, the PDF contains front sheets only.

### Card front

The card is a flex column. Each visible block is preceded by its gap. A hidden
block drops its gap too. The artwork takes whatever height is left.

All measurements are from the cut line. This is the tallest case, with every
block shown, a two-line title, and a five-line description:

Block | Gap before | Height | Content
:---- | :--------- | :----- | :------
Artwork | None | 44.1 mm or more | Full card width. Extends into the top, left, and right bleed. Shows the whole cover over a blurred copy of itself.
Title | 2.5 mm | 4.4 mm per line | Montserrat Bold, 11 pt, line height 12.5 pt, one or two lines, then an ellipsis.
Stats row | 1.5 mm | 4.5 mm | Players, playing time, and weight, in that order.
Description | 2 mm | 3.35 mm per line | Montserrat Regular, 7.5 pt, line height 9.5 pt, up to five lines.
Credits | 2 mm | 3.2 mm | Designer and artist, 6.5 pt, line height 8.5 pt.
Bottom inset | None | 3.5 mm | Empty.

The blocks below the artwork add up to 44.8 mm in the tallest case, which
leaves 44.1 mm for the artwork.

Rules:

*   The area below the artwork is white. White needs no ink and extends into
    the bleed at no cost.
*   All text is left-aligned and stays 3.5 mm inside the left, right, and
    bottom cut lines. The text column is 56.5 mm wide.
*   The title and description are `#1d1929`. The stats, credits, and icons
    are `#5b5470`.
*   The card has no frame or border. A border makes cutting errors visible.
*   **Stats row.** Each item is a 3 mm icon, a 1 mm space, and 8 pt text.
    Items are left-aligned with 4 mm between them. Weight is written as
    `2.3 / 5`. Players and playing time have no switch. The **Weight** switch
    hides weight.
*   **Credits.** Every designer and every artist that BGG lists, as a 2.5 mm
    icon, a 1 mm space, and the names joined with commas. If both lists fit,
    they share one row, split into two equal halves: designer on the left,
    artist on the right. If either is too long for its half, each takes a
    full row, designer first. Names that still do not fit are counted, as in
    `Ann Lee, Bo Diaz +2`. A single name that is too long is cut with an
    ellipsis. If only one of the two is shown, it takes the full width.
*   **Icons.** Five vector icons, drawn as outlines with a stroke of 0.7 pt.
    Their shapes come from the `lucide-react` icons that the old card uses:
    `Users` (players), `Clock` (time), `Brain` (weight), `PencilRuler`
    (designer), and `Palette` (artist). Icons are language-neutral, so the card has no
    translated labels.
*   **Missing values.** An empty players, time, designer, or artist value
    hides that item. A weight of 0 means BGG has no rating and hides weight.
    If every item in a row is hidden, the row and its gap are dropped.
*   **All switches off.** With no title, description, or credits, the card
    still shows artwork and the stats row.
*   **Cover and backdrop.** The artwork block has two layers. The front
    layer is the whole cover, scaled to fit inside the block without
    cropping, and centered. It stays 2 mm inside the cut line at the top,
    left, and right, and 2 mm above the text, so a cut that lands slightly
    off never clips it. The back layer is a blurred copy of the same image,
    scaled to fill the block and the bleed. A cover of any shape is
    readable in full, and the space around it is filled with its own colors.
*   **No artwork.** A brand-purple (`#8367c7`) block fills the artwork area.
    If the blurred copy can't be made, the block is white behind the cover.
*   The linen texture, watermark, and blur of the old card are removed. They
    never printed.

To support the missing-value rule, the normalizer stops inventing
placeholders. See file 27 in the implementation plan.

#### Description fitting

`description.ts` exports a pure function:

```ts
type Measure = (text: string, fontSizePt: number) => number;  // Width in pt.

function fitDescription(
  text: string,
  options: { measure: Measure; widthPt: number; fontSizePt: number; maxLines: number },
): string;
```

1.  Split the text into sentences. A sentence ends at one or more of `.`,
    `!`, or `?`, then any closing quotes or brackets, followed by white space
    or the end of the text.
1.  Don't end a sentence after `...`, after a single capital letter and a
    period (as in "U.S." or "J. R. R."), or after one of these abbreviations:
    Mr, Mrs, Ms, Dr, St, Jr, Sr, vs, etc, No, Vol, Inc, Ltd, Co, e.g, i.e.
1.  Text with no sentence end is one sentence.
1.  Count lines by greedy word wrap: add words to a line while the measured
    width is at most `widthPt`. A single word wider than the line takes a
    line of its own.
1.  Add whole sentences while the line count is at most `maxLines`. Return
    the result if at least one sentence fits.
1.  Otherwise, take the first sentence, drop words from its end until the
    text plus an ellipsis character fits, strip trailing punctuation, and
    append the ellipsis character.
1.  Empty text returns an empty string, and the card drops the description
    block.

The card calls it with `maxLines` 5, `fontSizePt` 7.5, and `widthPt` equal to
97% of the 56.5 mm text column (155.4 pt). The 3% margin covers small
differences between this word wrap and the PDF library's. The PDF library's
hyphenation is turned off, so it never breaks a word. The description text
component also has a five-line limit as a safeguard. In the 200-description
measurement, the safeguard never triggered.

To give the function enough text, the normalizer keeps the first 300
characters of the cleaned description instead of 200. A fitted description is
at most about 210 characters, so 300 is enough to find the sentence end.
Cached games hold the old 200-character text, so the cache key changes. See
file 28 in the implementation plan.

### Fonts and text

`fonts.ts` registers Montserrat Regular and Montserrat Bold with the PDF
library and turns hyphenation off. The font files are served from
`public/fonts/`. Montserrat is the La Matatena heading font and is licensed
under the SIL Open Font License, which allows redistribution.

`text-measure.ts` loads Montserrat Regular with `fontkit` and exports:

```ts
interface Measurer {
  measure: Measure;
  printable(text: string): { text: string; removed: number };
}

function createMeasurer(fontBytes: Uint8Array): Measurer;
function loadMeasurer(): Promise<Measurer>;   // Browser. Fetches the font once.
```

`printable` removes every character that Montserrat has no glyph for, then
collapses repeated spaces. It reports how many characters it removed. The
engine passes every title, name, and description through it, because the PDF
library prints unrelated symbols for a character the font lacks.

A title written only in Chinese or Japanese becomes empty, and the card drops
the title block. Generation reports how many titles lost characters.

`prepare.ts` turns a `NormalizedGame` into the strings a card shows:

```ts
interface PreparedCard {
  id: string;
  title: string;
  description: string;      // Already fitted.
  players: string;
  time: string;
  weight: number;
  designer: string;
  artist: string;
  imageUrl: string;         // Empty when the game has no image.
  titleLostCharacters: boolean;
}

function prepareCard(game: NormalizedGame, measurer: Measurer): PreparedCard;
```

`CardFront` only draws a `PreparedCard`. It doesn't fit or clean text.

### Card back

There are two backs. Both are scatters of jacks, both are point-symmetric,
and both are drawn as vector paths.

*   **Color**: filled jacks in four sizes and four tones, on brand purple
    (`#8367c7`). This is the "mixed sizes" pattern.
*   **Line art**: a sparser scatter of outlined jacks, black on white, for
    black-and-white printers and for saving ink. The outline is bent by a
    smooth wave so that it looks drawn by hand. There are four bent versions
    of the outline, and each jack uses one of them. Every outline is 0.3 mm
    wide, whatever the size of the jack. The smallest jacks are solid black.
    Between the jacks are the balls of the game: six outlined circles, each
    with a dotted trail of the bounces that brought it there.

*   `back-pattern.ts` is a data file. It exports the jack's SVG path, a
    fixed list of 142 jacks for the color back, four bent outlines, and a
    fixed list of 58 jacks for the line-art back, and the balls and trail
    dots of the line-art back. Each jack has a position
    in millimeters from the card center, a size, and a rotation in degrees.
    A color jack also has a color. A line-art jack has the number of its
    outline and whether it is solid. A ball or trail dot has a position, a
    radius, and whether it is solid.
*   The size of a jack is the width of its shape. The path sits in a 64-unit
    box and its shape spans 56 units, so the scale is the size divided by 56.
*   The list is point-symmetric: every jack has a twin at the opposite
    position, rotated a further 180°. The back looks the same upside down.
*   The pattern covers 67.5 mm × 92.9 mm, which is larger than the bleed
    rectangle. `CardBack` clips it to the bleed rectangle.
*   `CardBack` draws each jack as a vector path, so the back prints sharp at
    any resolution.
*   The colors are opaque. Transparency makes some printer drivers convert
    the page to an image.

The color back:

Tier | Size | Jacks per back | Color
:--- | :--- | :------------- | :----
Large | 19 mm | 8 | `#6a4fb3`
Medium | 11 mm | 28 | `#9c82e0`
Small | 6 mm | 48 | `#c1afeb`
Tiny | 3.4 mm | 58 | `#cdc2e9`

The line-art back:

Tier | Size | Jacks per back
:--- | :--- | :-------------
Large | 20 mm | 6
Medium | 12 mm | 14
Small | 7 mm | 20
Tiny, solid | 4 mm | 18

The large and medium jacks are placed first, then the balls and their trails,
then the small and tiny jacks around both. A ball is 4.4 mm wide. A trail has
9 to 11 dots, 0.6 mm to 1.2 mm wide, that shrink with distance from the ball.

`scripts/make-back-pattern.mjs` generated the data file once, from the icon
path in the separate `la-matatena` repository
(`.github/assets/matatena-icon.svg`) and a seeded scatter. The script holds
its own copy of the path. The app never runs it.

The author wrote the script and committed both files in step 2. The seeds and
the placement rules are in the script, not in this document. A test confirms
that the color back matches the mockup that was approved.

### Artwork loading

The PDF library needs the image bytes. The browser can't read them from BGG's
image host directly, so `images.ts` fetches each image through the Next.js
image optimizer. The app already uses the optimizer for thumbnails, and
`next.config.ts` already allows it to load from that host.

```none
/_next/image?url=ENCODED_IMAGE_URL&w=WIDTH&q=75
```

`ENCODED_IMAGE_URL` is the image URL, percent-encoded. It is a BGG URL, or a
path that starts with `/` for a local file such as a fixture image. `WIDTH` is
always 828.

*   The request sends `Accept: image/jpeg,image/png`. The optimizer then
    returns JPEG or PNG, which are the formats the PDF library reads.
*   The whole cover is shown, so it is never wider than the 63.5 mm card.
    828 pixels across 63.5 mm is 331 dpi, and a cover that is drawn smaller
    prints at a higher resolution. The optimizer doesn't enlarge small
    images.
*   828 and quality 75 are Next.js defaults. The design relies on
    `next.config.ts` not overriding `deviceSizes` or `qualities`.
*   **Blurred copy.** After an image loads, the browser draws it on a canvas
    12 pixels wide, then enlarges it in three steps to 324 pixels. Shrinking
    and enlarging blurs the image in every browser, with no canvas filter. A
    25% white veil is drawn over it so the sharp cover stands out. The result
    is a JPEG of a few kilobytes. A transparent image is drawn over white
    first.
*   At most four images load at the same time.
*   A load fails when the response status isn't 200, when the content type
    isn't `image/jpeg` or `image/png`, or after 20 seconds. A game with an
    empty image URL isn't requested and doesn't count as a failure.
*   The loaded cover and its blurred copy are kept as blob URLs, which are
    strings the PDF library accepts as image sources. This was checked in
    the app.

```ts
interface Artwork { image: string; backdrop: string | null }
type ArtworkMap = Map<string, Artwork | null>;   // Image URL to artwork. Null is a failure.

const ARTWORK_WIDTH = 828;
function fetchArtwork(url: string): Promise<Artwork | null>;
function loadArtwork(
  urls: string[], onProgress?: (done: number, total: number) => void,
): Promise<ArtworkMap>;
function releaseArtwork(map: ArtworkMap): void;   // Revokes the blob URLs.
```

`loadArtwork` removes duplicate and empty URLs before it starts. `onProgress`
counts images.

### Preview

`CardPreview` replaces the old card in the workspace.

```ts
interface CardPreviewProps {
  game: NormalizedGame;
  settings: CardSettings;
}
```

*   It prepares the card, loads its artwork, builds a one-page PDF whose page is one card at cut size, and draws that
    page on a `<canvas>` with `pdfjs-dist`.
*   The canvas is 240 × 336 CSS pixels, the size of the old card. Its backing
    store is multiplied by the device pixel ratio.
*   It rebuilds when the game or a switch changes.
*   It keeps loaded artwork in a module-level map with the image URL as the
    key. The map holds 20 entries. When it is full, the least recently used
    entry is removed and its blob URLs are revoked. A switch change reuses
    the loaded image.
*   The canvas keeps showing the previous card until the next one is drawn.
    Each rebuild has a sequence number, and a result that is no longer the
    latest is discarded.
*   The page keeps its existing dashed placeholder for when no game is
    selected, and its existing spinner overlay for when it is fetching game
    details. `CardPreview` is rendered only when a game is selected.
*   If a build fails, the preview shows the "Could not build the PDF."
    message in place of the canvas.
*   An image that fails to load isn't kept in the map, so the next redraw
    tries again.
*   There is no delay before a rebuild. With the artwork already loaded, a
    rebuild was measured at under 100 ms.

### Generation and download

`generate.ts` builds one file per call:

```ts
interface CardSettings {
  showTitle: boolean; showDesigner: boolean; showArtist: boolean;
  showWeight: boolean; showDescription: boolean;
}

interface GenerateOptions {
  games: NormalizedGame[];        // At most PART_SIZE games.
  paper: PaperId;
  backStyle: BackStyle;           // "color", "line", or "none".
  settings: CardSettings;
  onProgress?: (phase: "artwork" | "pdf", done: number, total: number) => void;
}

interface GenerateResult {
  blob: Blob;
  failedImages: number;
  titlesWithLostCharacters: number;
}

const PART_SIZE = 240;
function generateDeckPdf(options: GenerateOptions): Promise<GenerateResult>;
function deckParts(count: number): [number, number][];   // Start and end of each part.
function deckFileName(username: string, part: number, partCount: number): string;
function downloadBlob(blob: Blob, fileName: string): void;
```

*   The function skips any entry that has no `id` or no `title`, prepares the
    rest, loads their artwork, builds the PDF, and releases the artwork.
*   The promise rejects if the PDF build fails. Image failures don't reject.
*   `onProgress` reports `"artwork"` once per image, then `"pdf"` once.
*   **Parts.** A file holds at most 240 cards: 30 front sheets, about 35 MB.
    The page splits a larger deck into consecutive parts of 240 and shows one
    button per part. Each click generates one part, so only one file is in
    memory at a time, and the browser never receives several automatic
    downloads.
*   **File name.** `shelf-shuffler-NAME.pdf` for a single part, and
    `shelf-shuffler-NAME-part-2-of-3.pdf` otherwise. `NAME` is the BGG
    username in lowercase, with every character outside `a-z`, `0-9`, `_`,
    and `-` replaced by `-`. An empty username gives `collection`.
*   **Download.** The page creates a link with the `download` attribute,
    clicks it, and revokes the blob URL after 60 seconds.

### Settings and controls

`CardSettings`, `PaperId`, `BackStyle`, `PreparedCard`, and `ArtworkMap` live
in `src/lib/print/types.ts`. The storage keys, the paper default, and the
functions that read the saved values live in `src/lib/print/settings.ts`. The five-switch shape is written inline in three
files today, and they switch to the shared type.

Two settings are added:

Setting | Control | Values | Local storage key
:------ | :------ | :----- | :----------------
**Paper** | Two-option control | `letter`, `a4` | `shelf_shuffle_paper`
**Card back** | Three-option control | `color`, `line`, `none` | `shelf_shuffle_back_style`

Each control is a group of native radio buttons inside a `<fieldset>`, styled
as one segmented control.

*   The page renders first with `letter` and the color back, then reads local
    storage in an effect, the same way `src/lib/i18n.tsx` reads the language.
*   With nothing stored, the paper default comes from the region in
    `navigator.language`. It is `a4`, except for these regions, which use
    `letter`: US, CA, MX, CO, CL, VE, PH, GT, CR, PA, DO, and PR. With no
    region in the language tag, it is `letter`.
*   The five existing switches stay as they are and aren't saved.

The print button changes:

*   Its label changes from "Prepare Print Deck" to **Download PDF**, with the
    deck size in parentheses as today.
*   When the deck has more than 240 games, one button per part replaces it.
    The sidebar works out the parts from the deck size and `PART_SIZE`.
*   While a file is generated, every download button is disabled, and one
    line under the buttons shows progress: `Loading artwork 12/96`, then
    `Building PDF…`.
*   When nothing is being generated, that line is help text that says to
    print double-sided at 100% scale.

After a download, the page shows messages through the existing toast
(`src/lib/contexts/toast-context.tsx`), which the page starts to use:

*   Always, a success message: "PDF ready. Print at 100% scale (actual
    size)."
*   If images failed, an error message with the count.
*   If titles lost characters, an error message with the count.
*   If generation rejects, an error message: "Could not build the PDF."

The toast context is unchanged. It can't update a message in place, which is
why progress is shown in the sidebar.

The translations are a plain object with no way to fill in values.
`src/lib/i18n.tsx` gains a helper that replaces each `{name}` in a string:

```ts
function format(template: string, values: Record<string, string | number>): string;
```

New translation strings, added to both languages under a `print` key:

Key | English | Spanish
:-- | :------ | :------
`download` | Download PDF | Descargar PDF
`part` | Part {i} · cards {from}–{to} | Parte {i} · cartas {from}–{to}
`loading_artwork` | Loading artwork {done}/{total} | Cargando imágenes {done}/{total}
`building` | Building PDF… | Generando PDF…
`hint` | Print double-sided at 100% scale. | Imprime a doble cara al 100%.
`ready` | PDF ready. Print at 100% scale (actual size). | PDF listo. Imprime al 100% (tamaño real).
`failed_images` | Images that could not be loaded: {n} | Imágenes que no se pudieron cargar: {n}
`lost_characters` | Titles with characters that can't be printed: {n} | Títulos con caracteres que no se pueden imprimir: {n}
`error` | Could not build the PDF. | No se pudo generar el PDF.
`paper` | Paper | Papel
`paper_letter` | Letter | Carta
`paper_a4` | A4 | A4
`back` | Card back | Reverso
`back_color` | Color | Color
`back_line` | Line art | Línea
`back_none` | None | Ninguno

### Test page

`/dev/sheet` is an existing developer page. It renders a sheet from the
fixture games, which are hard-coded sample games in `src/lib/fixtures.ts`,
with no BGG username and no BGG request. It changes to call `generateDeckPdf`
with the fixtures and show the file in an `<iframe>`, with a paper choice, a
card back choice, and a download link.

## Alternatives considered

### Alternative A: Fix the browser print path

*   **Pros**: No PDF library. The card stays an HTML component, and the
    preview is the same DOM that prints.
*   **Cons**: The result depends on the print dialog. In the spike, sending a
    Letter sheet to A4 paper shrank every card to 61.8 mm wide with no
    warning. Safari and Firefox handle page size rules differently and were
    not tested. A print shop needs a file, not a web page.
*   **Reason for rejection**: Rejected by author: the output has to work for
    a print shop, and the failure mode is silent.

### Alternative B: `pdf-lib`

*   **Pros**: Measured as exact. Small, with no layout engine to learn.
*   **Cons**: Drawing calls take x and y coordinates, so text wrapping,
    truncation, and the reflow when a switch hides a block would all be
    written by hand. The last release was in 2021.
*   **Reason for rejection**: Rejected by author: the card front is mostly
    wrapped text, and `@react-pdf/renderer` was confirmed to work in the app.

### Alternative C: Nine cards per sheet, three by three in portrait

*   **Pros**: One more card per sheet.
*   **Cons**: On Letter, nine cards leave 12.7 mm of height for two margins
    and two gutters. There is no room for bleed.
*   **Reason for rejection**: Rejected by author: bleed and printable margins
    matter more than one card per sheet.

### Alternative D: A custom image proxy route

*   **Pros**: Full control over caching and image size.
*   **Cons**: A server route that fetches remote URLs has to restrict which
    hosts it accepts. The optimizer already does this through
    `remotePatterns` in `next.config.ts`, and already resizes.
*   **Reason for rejection**: Rejected by author: the optimizer does the job
    with no server code.

### Alternative E: Generate the PDF on the server with headless Chrome

*   **Pros**: The card stays HTML, and the server controls the print settings.
*   **Cons**: Needs a Chromium binary on the server, long-running requests,
    and uploads of the whole deck.
*   **Reason for rejection**: Rejected by author: too much infrastructure for
    a file the browser can build.

### Alternative F: Show the preview PDF in an `<iframe>`

*   **Pros**: No `pdfjs-dist` dependency.
*   **Cons**: The browser's PDF viewer adds its own toolbar, and only Chrome
    lets a page hide it. A browser set to download PDFs shows nothing. Each
    switch change reloads the viewer with a flash.
*   **Reason for rejection**: Rejected by author: the preview is the main
    interactive surface of the app. The canvas was measured at under 100 ms
    per redraw and looks the same in every browser.

### Alternative G: A character budget for the description

*   **Pros**: No font measurement. One number.
*   **Cons**: Characters differ in width. A 150-character budget overflowed
    four lines for nine of 200 real descriptions, and an overflow cuts the
    text in the middle of a sentence.
*   **Reason for rejection**: Rejected by author: it can't meet the goal that
    the description ends at a sentence.

### Alternative H: Generate the back pattern at run time

*   **Pros**: The pattern could adapt to other card sizes.
*   **Cons**: A seeded generator with placement rules and its tests, to
    compute a constant. Other card sizes are a non-goal.
*   **Reason for rejection**: Rejected by author: a committed data file is
    simpler and reproduces the approved mockup exactly.

--------------------------------------------------------------------------------

## Non-functional requirements

*   **Performance**: PDF generation runs on the main thread and freezes the
    page while it builds: about 5 seconds for a 240-card part on the test
    machine. The sidebar shows progress during artwork loading, which is the
    longer phase.
*   **Memory**: A 240-card part used about 400 MB in Chrome on the test
    machine. One part is built at a time.
*   **Hosting cost**: On a host that bills for image optimization, such as
    Vercel, each distinct artwork URL and width is one transformation the
    first time it is requested. A 2,000-game collection is about 2,000
    transformations. `next.config.ts` sets `images.minimumCacheTTL` to 31
    days so that results stay cached. The preview and the deck request the
    same widths, so they share cached results.
*   **Local storage**: Descriptions grow from 200 to 300 characters. For
    2,191 games that is about 0.7 million characters of description, inside
    the browser's limit of about 5 million. `cache.ts` logs a failed write to
    the console and continues, as it does today.
*   **Privacy**: The BGG username is stored in local storage. The deck and
    the PDF never leave the browser.
*   **Rollback**: The work lands on the `refactor/card-print-engine` branch,
    one commit per implementation step. Steps 1 to 3 add code without
    changing the app's main page. Reverting the commits of steps 4 and 5
    restores the old card and print path.

--------------------------------------------------------------------------------

### Changes made during implementation

The design above describes what was built. These points differ from the
version that was approved:

*   **Card back** became a three-way choice (color, line art, none) at the
    author's request, replacing the on-off **Card backs** switch.
*   `vitest` is version 3, not the latest. Version 5 requires a newer
    `@types/node` than the project uses.
*   Files that the plan didn't list: `src/lib/print/settings.ts` and its
    test, `src/lib/print/test-helpers.tsx`, `src/lib/normalizer.test.ts`, and
    `scripts/render-sample.test.tsx`, which renders sample sheets to PNG for
    a visual check and isn't part of `npm test`.
*   `createMeasurer` returns a promise, because it loads `fontkit` with a
    dynamic import.
*   `CardFront` and `CardBack` take their position on the page as `x` and
    `y`, in addition to the properties in the plan.
*   The artwork block shows the whole cover over a blurred copy of itself,
    at the author's request. The approved version scaled the image to fill
    the block and cropped what didn't fit. Because the cover is never wider
    than the card, one image width is enough, and the second width of 1080
    was removed.
*   The lint totals after the work are 13 errors and 2 warnings. The 13
    errors are the ones that existed before, in files this work didn't
    create.

### Additional resources

*   The La Matatena brand palette, in the separate `la-matatena` repository:
    `.github/assets/brand-palette.json`.
*   The La Matatena icon, in the same repository:
    `.github/assets/matatena-icon.svg`.
*   An earlier working note, the concepts brief, recorded the choice of PDF
    library, sheet spacing, and card back. It isn't in the repository. This
    document repeats everything from it that the design depends on.

### Future improvements

*   **Chinese, Japanese, and Korean titles**: Load a font for those scripts
    only when a deck needs it. Each such font is several megabytes.
*   **Private collections**: Accept a BGG collection export file for
    collections that the BGG API doesn't return.
*   **Background generation**: Move PDF generation to a web worker so the page
    stays responsive while a part is built.
*   **Spanish descriptions**: Translate or hand-write short descriptions.

--------------------------------------------------------------------------------

## Detailed implementation plan

The work is five steps, one commit each. `npx tsc --noEmit`, `npm run build`,
and `npm test` pass after every step.

Step | What it does | Files
:--- | :----------- | :----
1 | Add dependencies, fonts, the test runner, and shared types. | 1 to 5
2 | Add the pure modules, the back pattern data, and their tests. | 6 to 14
3 | Add the PDF components, artwork loading, generation, the preview, and the new translation strings. Switch the fixtures and the test page to the new path. | 15 to 26, and the additions in 32
4 | Wire the new path into the main page. Fix the data that the cards show. | 27 to 34
5 | Delete the old card and print code. Correct the README file. | 35 to 37, and 2 again

### Target files to create or modify

#### 1. `package.json` (Modify)

*   **Type / Scope**: Build configuration.
*   **Proposed changes**: Add `@react-pdf/renderer`, `pdfjs-dist`, and
    `fontkit` as dependencies. `fontkit` uses the same version that
    `@react-pdf/renderer` installs, so only one copy is bundled. Add `vitest`,
    `mupdf`, and `@types/fontkit` as development dependencies. `fontkit`
    ships no type declarations. Add a `test` script that runs
    `vitest run`. Install with the registry `https://registry.npmjs.org/`.

#### 2. `package-lock.json` (Modify)

*   **Type / Scope**: Build configuration.
*   **Proposed changes**: Updated by the install in file 1, and again by the
    removal in file 36.

#### 3. `vitest.config.ts` (Create)

*   **Type / Scope**: Test configuration.
*   **Proposed changes**: Map the `@` path alias to `src`, matching
    `tsconfig.json`. Use the Node environment. Include `src/**/*.test.ts` and
    `src/**/*.test.tsx`. Set `passWithNoTests` to true, because step 1 adds
    the test script before any test exists.

#### 4. `public/fonts/Montserrat-Regular.ttf`, `public/fonts/Montserrat-Bold.ttf`, and `public/fonts/OFL.txt` (Create)

*   **Type / Scope**: Static assets.
*   **Proposed changes**: The two static font files and the license text from
    the Montserrat project on GitHub (`JulietaUla/Montserrat`,
    `fonts/ttf/`).

#### 5. `src/lib/print/types.ts` (Create)

*   **Type / Scope**: TypeScript types.
*   **Proposed changes**: Export `CardSettings`, `PaperId`, `PreparedCard`,
    and `ArtworkMap` as defined in the technical plan.

#### 6. `src/lib/print/geometry.ts` (Create)

*   **Type / Scope**: TypeScript module, pure.
*   **Proposed changes**: Export `layoutSheet`, `chunk`, the constants, and
    the types listed in [Sheet geometry](#sheet-geometry).

#### 7. `src/lib/print/geometry.test.ts` (Create)

*   **Type / Scope**: Unit test.
*   **Proposed changes**: For both papers, check what the PDF measurement
    test can't see: there are 44 cut marks, no cut mark crosses the inside of
    a card, every cut mark lies within the paper, and every bleed rectangle
    and the ruler with its ticks and label lie at least `PRINTABLE_MARGIN`
    from every paper edge. The label box is estimated as 40 mm wide and
    2.5 mm tall above its baseline. Check `chunk` with 0, 8, and 11 items.

#### 8. `src/lib/print/description.ts` (Create)

*   **Type / Scope**: TypeScript module, pure.
*   **Proposed changes**: Export `fitDescription` and the `Measure` type as
    described in [Description fitting](#description-fitting).

#### 9. `src/lib/print/description.test.ts` (Create)

*   **Type / Scope**: Unit test.
*   **Proposed changes**: Use a fake measurer that returns a fixed width per
    character. Cover: empty text; text that fits whole; two sentences where
    only the first fits; a first sentence too long, ending with an ellipsis
    at a word boundary; `!` and `?`; an abbreviation ("Dr. Who"); initials
    ("U.S."); `...` inside a sentence; a closing quote after the period; text
    with no sentence end; and one word wider than the line.

#### 10. `src/lib/print/text-measure.ts` (Create)

*   **Type / Scope**: TypeScript module.
*   **Proposed changes**: Export `createMeasurer` and `loadMeasurer` as
    described in [Fonts and text](#fonts-and-text). `loadMeasurer` imports
    `fontkit` dynamically and fetches `/fonts/Montserrat-Regular.ttf` once.

#### 11. `src/lib/print/text-measure.test.ts` (Create)

*   **Type / Scope**: Unit test.
*   **Proposed changes**: Load the font from `public/fonts/`. Check that a
    longer string measures wider, that "Señor Ōkami" passes through
    `printable` unchanged, and that "麻将 Mahjong" becomes "Mahjong" with two
    characters removed.

#### 12. `scripts/make-back-pattern.mjs` (Create)

*   **Type / Scope**: Node script, run by hand.
*   **Proposed changes**: Committed by the author as it is, from the mockup
    spike. It holds the
    jack path, places the four tiers with a seeded scatter in the top half of
    a 67.5 mm × 92.9 mm area, mirrors them, blends each tier's color with
    the background into an opaque color, and writes `back-pattern.ts`.

#### 13. `src/lib/print/back-pattern.ts` (Create)

*   **Type / Scope**: TypeScript data, generated by file 12.
*   **Proposed changes**: Committed by the author as generated. It exports `JACK_PATH`, `JACK_BOX` (64), `JACK_SPAN`
    (56), `BACK_COLOR` (`#8367c7`), `BACK_JACKS` (142 jacks), and for the
    line-art back `LINE_JACK_PATHS`, `LINE_JACKS` (58 jacks), `LINE_DOTS`,
    `LINE_COLOR`, and `LINE_WIDTH`.

#### 14. `src/lib/print/back-pattern.test.ts` (Create)

*   **Type / Scope**: Unit test.
*   **Proposed changes**: Check that the list has 142 jacks with the tier
    counts in the technical plan, that every jack has a twin at the opposite
    position rotated 180°, and that every color is a six-digit hex color.

#### 15. `src/lib/print/fonts.ts` (Create)

*   **Type / Scope**: TypeScript module.
*   **Proposed changes**: Export `registerFonts(basePath = "/fonts")`. It
    registers the two Montserrat files with the PDF library and turns
    hyphenation off. It does nothing on a second call. The Node tests pass
    the path of `public/fonts` on disk.

#### 16. `src/lib/print/prepare.ts` (Create)

*   **Type / Scope**: TypeScript module, pure.
*   **Proposed changes**: Export `prepareCard` as described in
    [Fonts and text](#fonts-and-text).

#### 17. `src/components/pdf/icons.tsx` (Create)

*   **Type / Scope**: PDF components.
*   **Proposed changes**: Five outline icons drawn with the PDF library's
    SVG primitives, with the shapes named in [Card front](#card-front).

#### 18. `src/components/pdf/card-front.tsx` (Create)

*   **Type / Scope**: PDF component.
*   **Proposed changes**: `CardFront` takes `card: PreparedCard`,
    `settings: CardSettings`, `artwork: string | null`, and `bleed: number`.
    It draws the blocks in [Card front](#card-front). With a bleed of 0 it
    draws the card at cut size, for the preview.

#### 19. `src/components/pdf/card-back.tsx` (Create)

*   **Type / Scope**: PDF component.
*   **Proposed changes**: `CardBack` takes `style: "color" | "line"`,
    `bleed`, and a position. It draws `BACK_JACKS` on `BACK_COLOR`, or
    `LINE_JACKS` as outlines on white, clipped to the bleed rectangle.

#### 20. `src/components/pdf/deck-document.tsx` (Create)

*   **Type / Scope**: PDF component.
*   **Proposed changes**: `DeckDocument` takes `cards: PreparedCard[]`,
    `artwork: ArtworkMap`, `paper: PaperId`, `settings: CardSettings`,
    `backStyle: BackStyle`, and `debugBoxes?: boolean`. For each chunk of
    eight cards it adds a front page with the cards, the 44 cut marks, and
    the ruler. Unless `backStyle` is `none`, it then adds a back page with
    eight backs, and with the back field for the color back. With `debugBoxes`, each card front and each card
    back is replaced by a magenta rectangle at cut size on a white page, and
    the back field isn't drawn.

#### 21. `src/lib/print/pdf-geometry.test.tsx` (Create)

*   **Type / Scope**: Integration test, Node.
*   **Proposed changes**: Render `DeckDocument` with 11 fixture games for
    Letter and A4, and rasterize each page with `mupdf` at 20 pixels per
    millimeter. Three checks:
    *   With `debugBoxes`: four pages, the page size, and every magenta edge
        within 0.1 mm of `layoutSheet`, on front and back pages.
    *   With a banded test image in three shapes (wide, tall, and square):
        both edge bands are visible and equally wide, so the cover wasn't
        cropped, and the cover sits 2 mm inside the cut line.
    *   With real cards, where the test maps every cover and backdrop to a
        solid cyan PNG as a data URI. The no-image fixture is skipped. Sample points
        stay 2 mm away from every cut line, where cut marks are drawn. At the
        top of each card, and at the outer left and right edges of the grid,
        the pixel 0.2 mm inside the bleed edge is cyan and the pixel 0.2 mm
        outside is white. Between two neighboring cards with artwork, the
        gutter is cyan across its full width. Next to an empty slot, the
        pixel 0.2 mm outside the bleed edge is white.
    *   With real cards: no dark ink lies in the 3.5 mm border at the left,
        right, and bottom of a card. The check reads pixels, because the text
        boxes that `mupdf` reports are wider than the ink.
    *   With real cards: no card has more than five description lines.
    *   For each back style: the page count is right, and the line-art back
        sheet contains no color.

#### 22. `src/lib/print/images.ts` (Create)

*   **Type / Scope**: TypeScript module, browser.
*   **Proposed changes**: Export `fetchArtwork`, `makeBackdrop`, `loadArtwork`, and
    `releaseArtwork` as described in [Artwork loading](#artwork-loading).

#### 23. `src/lib/print/generate.ts` (Create)

*   **Type / Scope**: TypeScript module, browser.
*   **Proposed changes**: Export `generateDeckPdf`, `deckFileName`, and
    `PART_SIZE` as described in
    [Generation and download](#generation-and-download).

#### 24. `src/components/card-preview.tsx` (Create)

*   **Type / Scope**: React component.
*   **Proposed changes**: `CardPreview` as described in [Preview](#preview),
    including the 20-entry artwork map. It sets the `pdfjs-dist` worker with
    `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)`, which
    was confirmed to work with the app's bundler.

#### 25. `src/lib/fixtures.ts` (Modify)

*   **Type / Scope**: Test data.
*   **Proposed changes**: Give the fixture games descriptions of several
    sentences and different lengths, without the `.slice(0, 200)`. Add a
    title with a non-ASCII Latin character, a title with Japanese characters,
    a game with an empty image, and a game with an empty designer and a
    weight of 0. Update the comment that says every image is local.

#### 26. `src/app/dev/sheet/page.tsx` (Modify)

*   **Type / Scope**: Test page.
*   **Proposed changes**: As described in [Test page](#test-page). It stops
    importing `PrintView`.

#### 27. `src/lib/normalizer.ts` (Modify)

*   **Type / Scope**: TypeScript module.
*   **Proposed changes**:
    *   Keep the first 300 characters of the description instead of 200.
    *   Decode numeric entities (`&#233;` and `&#xE9;`) in general, in
        addition to the named ones.
    *   Use an empty string, not "Unknown Designer" or "Unknown Artist", when
        a game has no designer or artist.
    *   Use an empty string for players when BGG gives no player counts.
    *   Use an empty string for time when the playing time is missing or 0,
        instead of "N/A min".
    *   Use an empty string for the image when a game has none.

#### 28. `src/lib/cache.ts` (Modify)

*   **Type / Scope**: TypeScript module.
*   **Proposed changes**: Change the cache key to
    `shelf_shuffle_game_cache_v2`. The first time `loadGameCache` runs in the
    browser, remove the old `shelf_shuffle_game_cache` key. A module-level
    flag makes the removal run once.

#### 29. `src/lib/contexts/print-context.tsx` (Modify)

*   **Type / Scope**: React context.
*   **Proposed changes**: In `addAllToDeck`, check `res.ok` for each batch.
    Today an error response is added to the deck and the cache as if it were
    a game. Skip a failed batch and add the games from the other batches. After the
    loop, if any batch failed, call `toast.error` with "Could not add N
    games", where N is the number of games in the failed batches. The text is
    hard-coded English, like the other messages in that file.

#### 30. `src/app/page.tsx` (Modify)

*   **Type / Scope**: Page component.
*   **Proposed changes**: Replace `GameCard` with `CardPreview`, inside the
    existing placeholder and spinner logic. Remove the
    `react-to-print` handler and the hidden `PrintView`. Add the paper and
    card backs state with the local storage behavior in
    [Settings and controls](#settings-and-controls). Add a handler that
    takes a part number, calls `generateDeckPdf`, downloads the file, and
    shows the toast messages. Call `useToast`. Use the shared `CardSettings`
    type.

#### 31. `src/components/sidebar.tsx` (Modify)

*   **Type / Scope**: React component.
*   **Proposed changes**: Use the shared `CardSettings` type. Add the
    **Paper** control, the **Card back** control, the part buttons, the
    progress line, and the help text. The properties become:

    ```ts
    interface SidebarProps {
      settings: CardSettings;
      onToggle: (key: string) => void;
      paper: PaperId;
      onPaperChange: (paper: PaperId) => void;
      backStyle: BackStyle;
      onBackStyleChange: (style: BackStyle) => void;
      deckCount: number;
      onDownload: (part: number) => void;        // Part numbers start at 1.
      progress: { phase: "artwork" | "pdf"; done: number; total: number } | null;
      bggUsername?: string;
      onOpenSettings?: () => void;
    }
    ```

    `onDownload` replaces `onPrint`. `progress` is null when nothing is being
    generated.

#### 32. `src/lib/i18n.tsx` (Modify)

*   **Type / Scope**: Translations.
*   **Proposed changes**: In step 3, add the `format` helper and the `print`
    strings from [Settings and controls](#settings-and-controls) to both
    languages. The rest is step 4. Remove `sidebar.prepare_queue`. Change `landing.print.desc` from a
    three-by-three grid to eight cards per sheet with backs. Change
    `landing.customize.desc`, which promises "glassmorphism overlays", to
    describe the switches. Remove the `card` block, which no component uses.

#### 33. `src/lib/i18n.test.ts` (Create)

*   **Type / Scope**: Unit test.
*   **Proposed changes**: Check that the English and Spanish translations
    have the same set of keys. The translation object is typed as `any`, so
    the type checker doesn't catch a key that is missing in one language.

#### 34. `next.config.ts` (Modify)

*   **Type / Scope**: Build configuration.
*   **Proposed changes**: Set `images.minimumCacheTTL` to 2,678,400 seconds
    (31 days).

#### 35. `src/components/game-card.tsx`, `src/components/print-view.tsx`, and `src/components/vibe-bar.tsx` (Delete)

*   **Type / Scope**: React components.
*   **Proposed changes**: Delete all three, after a search of `src` confirms
    nothing else imports them. `vibe-bar.tsx` is imported by `game-card.tsx`.

#### 36. `package.json` (Modify)

*   **Type / Scope**: Build configuration.
*   **Proposed changes**: Remove `react-to-print`, which only the old
    `page.tsx` handler used.

#### 37. `README.md` (Modify)

*   **Type / Scope**: Documentation.
*   **Proposed changes**:
    *   Correct the versions: Next.js 16, Tailwind 4, and Framer Motion 12.
    *   Replace the feature list that describes the linen finish,
        glassmorphism, and three-by-three grids with the PDF output, the two
        paper sizes, eight cards per sheet, and double-sided printing.
    *   Remove the Supabase feature bullet, the Supabase environment
        variables, and the "Database Sync" section. Keep `BGG_API_KEY`.
    *   Add how to print: double-sided, at 100% scale, and check the ruler.

### Verification plan

*   **Compilation and build**: `npx tsc --noEmit` and `npm run build`, after
    every step.
*   **Unit tests**: `npm test` runs the geometry, description, text
    measurement, back pattern, and translation tests.
*   **Integration test**: `npm test` also runs `pdf-geometry.test.tsx`, which
    measures the generated PDF.
*   **Static analysis and linting**: `npm run lint` reports 13 errors and 10
    warnings before this work, all in existing files. The created files have
    no errors or warnings, and the totals don't increase.
*   **Browser check**: In headless Chrome, load `/dev/sheet` and confirm that
    a PDF is generated with no console errors. Load the main page, select a
    game, and confirm that the preview canvas is drawn and redraws when a
    switch changes.
*   **Manual check**: Print one double-sided sheet at 100% scale. The ruler
    measures 100 mm. Held to the light, the backs sit behind the fronts. One
    cut card fits a poker-size sleeve. This check needs a printer and is done
    by the author.

--------------------------------------------------------------------------------

*Drafted with EGM, the Elephant-Goldfish method for writing and reviewing
design documents.*
