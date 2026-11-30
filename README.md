# Shelf Shuffler 🃏

[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-ff0055?style=for-the-badge&logo=framer)](https://www.framer.com/motion/)
[![BGG Powered](https://img.shields.io/badge/Powered_By-BoardGameGeek-2e3d8c?style=for-the-badge)](https://boardgamegeek.com)

**Shelf Shuffler** is a professional-grade board game catalog generator. It syncs your BoardGameGeek collection and transforms it into a premium "Catalog Deck"—printable reference cards, one per game, that you can shuffle to pick what to play and keep as a physical record of your hobby.

---

## 💎 The "Catalog Deck" Experience
Every game becomes one poker-size card (63.5 × 88.9 mm), delivered as a print-ready PDF:

- **Card front**: The whole box cover on top, over a blurred copy of itself, so no cover is ever cropped. Below it: the title, players, playing time, weight, a short description that ends on a full sentence, and the designer and artist.
- **Card back**: A La Matatena jack pattern in color, a black-and-white line-art version for mono printers, or no back at all.
- **Eight cards per sheet**: A 4 × 2 landscape grid on Letter or A4, with 3 mm gutters, 1.5 mm of bleed, and cut marks.
- **Double-sided**: Each sheet of fronts is followed by a sheet of backs that lines up with it, whichever edge your printer flips on.
- **Live preview**: The card on screen is drawn from the same PDF component that gets printed.

## 🚀 Key Features
- **Instant BGG Sync**: Connect your library just by entering your username. No account and no CSV exports needed.
- **LatAm Spanish & English**: Built-in multi-language support (ES default) with a global toggle.
- **Caching**: The browser keeps your collection, deck, card switches and game details in local storage. The server keeps each game's details for seven days and shares them between visitors, so BGG is only asked for games nobody has looked up lately.
- **Batch Processing**: "Add All" fetches game details in batches to fill your deck in seconds.
- **Card Switches**: Show or hide the title, designer, artist, weight, and description on every card.

## 🖨️ Printing
1. Add games to your deck, pick **Paper** (Letter or A4) and **Card back**, and click **Download PDF**. A deck of more than 240 cards is split into parts.
2. Print the PDF **double-sided at 100% scale** ("Actual size"). Do not use "Fit to page".
3. Check the ruler at the bottom of a front sheet: it must measure exactly 100 mm. If it does not, the printout was scaled.
4. Cut along the marks. Cut from the front side.

## 🛠️ Prerequisites
- [Node.js](https://nodejs.org/) (v18.0+)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- Internet connection (for BGG XML API2 interaction)

## 🏁 Getting Started

### 1. Installation
```bash
git clone https://github.com/zapata131/shelf-shuffle.git
cd shelf-shuffle
npm install
```

### 2. Configuration
Create a `.env.local` file in the root:
```env
# BGG API Key (Optional, BGG rate limits apply)
BGG_API_KEY=your_key_here
```

### 3. Direct Launch
```bash
npm run dev
```
Navigate to [http://localhost:3000](http://localhost:3000) and start shuffling!

### 4. Tests
```bash
npm test
```
The tests build real PDFs and measure them: every card must be 63.5 × 88.9 mm and within 0.1 mm of its position.

The page at `/dev/sheet` builds a deck from sample games without a BGG username, which is handy when working on the cards.

The design is described in [docs/designs/card-print-engine.md](./docs/designs/card-print-engine.md).

## 📜 Attribution & Data
This project is **Powered by [BoardGameGeek](https://boardgamegeek.com)**.
All metadata and imagery are provided via the BGG XML API2 and remain the properties of their respective creators and BoardGameGeek.

---
*Built for the community by [zapata131](https://github.com/zapata131)*
