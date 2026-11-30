import { NormalizedGame } from "@/lib/normalizer";

const DESCRIPTION =
  "In this fixture game players collect, trade and build across a shared map while racing to complete objectives before the final round ends. It is deliberately long so that it runs past the 200 character cut.".slice(0, 200);

const TITLES = [
  "Catan",
  "Twilight Imperium: Fourth Edition",
  "Azul",
  "Terraforming Mars",
  "Wingspan",
  "The Castles of Burgundy: Special Edition",
  "7 Wonders Duel",
  "Root",
  "Gloomhaven: Jaws of the Lion",
  "Carcassonne",
  "Brass: Birmingham",
];

/**
 * Login-free fixture games for the dev pages. Eleven games, so the sheet
 * has one full page and one partial page. The image is a local file so the
 * page works offline.
 */
export const FIXTURE_GAMES: NormalizedGame[] = TITLES.map((title, i) => ({
  id: `fixture-${i + 1}`,
  title,
  designer: "Fixture Designer",
  artist: "Fixture Artist",
  image: "/bgg-powered.png",
  description: DESCRIPTION,
  players: i % 2 === 0 ? "2-4" : "1-5",
  time: `${30 + i * 15} min`,
  weight: 1.5 + (i % 6) * 0.5,
}));
