import { NormalizedGame } from "@/lib/normalizer";

const DESCRIPTIONS = [
  "Players collect, trade and build across a shared island while racing to ten points. Every roll of the dice hands out resources, and every trade is a negotiation.",
  "An epic game of galactic conquest in which three to six players take the role of one of seventeen factions, each vying for galactic domination through military might, political maneuvering, and economic bargaining over an entire afternoon and evening of play.",
  "Draft colored tiles and place them on your wall. Score for rows, columns and sets.",
  "Compete with rival corporations to make Mars habitable. Raise the temperature, create oceans and plant forests, and play project cards that build your engine.",
  "You are bird enthusiasts seeking to attract the best birds to your wildlife preserves!",
  "",
  "A two-player version of the classic. Draft cards over three ages. Win by military, science, or points.",
  "Decide the fate of the woodland as the Marquise de Cat, the Eyrie Dynasties, the Woodland Alliance, or the Vagabond, in a game of adventure and war in which no two sides play alike and every alliance is temporary...",
  "A cooperative campaign of tactical combat. Dr. Saw would approve! Play through twenty-five scenarios with four new characters.",
  "Place a tile, place a follower, score a feature. That is the whole game.",
  "Build networks, grow industries, and navigate the world of the Industrial Revolution between 1770 and 1870 in the West Midlands.",
];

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
  "Señor Ōkami ブレイド",
  "Brass: Birmingham",
];

/**
 * Login-free fixture games for the dev page and the PDF tests. Eleven games, so a
 * deck has one full sheet and one partial sheet. Most use a local image, so the
 * page works offline. The fixtures cover the awkward cases on purpose:
 * no description (6th), no image (3rd), no designer and no weight (5th), and a
 * title with accents and with characters the font lacks (10th).
 */
export const FIXTURE_GAMES: NormalizedGame[] = TITLES.map((title, i) => ({
  id: `fixture-${i + 1}`,
  title,
  designer: i === 4 ? "" : "Fixture Designer",
  artist: i % 3 === 0 ? "An Artist With A Remarkably Long Name" : "Fixture Artist",
  image: i === 2 ? "" : "/bgg-powered.png",
  description: DESCRIPTIONS[i],
  players: i % 2 === 0 ? "2-4" : "1-5",
  time: `${30 + i * 15} min`,
  weight: i === 4 ? 0 : 1.5 + (i % 6) * 0.5,
}));
