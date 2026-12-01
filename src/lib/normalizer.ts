export interface NormalizedGame {
  id: string;
  title: string;
  /** Every designer, joined with ", ". */
  designer: string;
  /** Every artist, joined with ", ". */
  artist: string;
  image: string;
  description: string;
  players: string;
  time: string;
  weight: number;
}

/**
 * Decodes common HTML entities and smart characters that appear in BGG data.
 */
export function decodeEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#10;/g, " ")
    .replace(/&#13;/g, "")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "—")
    .replace(/&hellip;/g, "...")
    .replace(/&deg;/g, "°")
    // Any other numeric entity, such as &#233; or &#xE9;.
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

/** The card fits whole sentences into about 210 characters, so 300 is enough to find a sentence end. */
const DESCRIPTION_LENGTH = 300;

/**
 * Strips HTML tags and decodes entities from game descriptions.
 */
export function cleanBGGDescription(html?: string): string {
  if (!html) return "";

  const stripped = String(html).replace(/<[^>]*>/g, "");
  const decoded = decodeEntities(stripped);

  return decoded.replace(/\s+/g, " ").trim().slice(0, DESCRIPTION_LENGTH);
}

export interface BGGValueAttr {
  "@_value"?: string | number;
}

export interface BGGLink extends BGGValueAttr {
  "@_type"?: string;
}

export interface BGGName extends BGGValueAttr {
  "@_type"?: string;
}

export interface RawBGGItem {
  "@_id": string | number;
  name?: BGGName | BGGName[];
  image?: unknown;
  description?: string;
  minplayers?: BGGValueAttr;
  maxplayers?: BGGValueAttr;
  playingtime?: BGGValueAttr;
  link?: BGGLink | BGGLink[];
  statistics?: {
    ratings?: {
      averageweight?: BGGValueAttr;
    };
  };
}

/**
 * Normalizes BGG API response data into a standard application format.
 * A value BGG does not provide is an empty string (or 0 for weight), and the card hides it.
 */
export function normalizeBGGGame(item: RawBGGItem): NormalizedGame {
  const stats = item.statistics?.ratings;

  const links = Array.isArray(item.link) ? item.link : item.link ? [item.link] : [];
  // Every name BGG lists, in BGG's order, joined with ", ". "(Uncredited)" is BGG's placeholder, not a person.
  const namesOf = (type: string): string => {
    const names: string[] = links
      .filter((l) => l["@_type"] === type)
      .map((l) => decodeEntities(String(l["@_value"] ?? "")).trim())
      .filter((name) => name && name !== "(Uncredited)");
    return [...new Set(names)].join(", ");
  };
  const designer = namesOf("boardgamedesigner");
  const artist = namesOf("boardgameartist");

  const minPlayers = Number(item.minplayers?.["@_value"]) || 0;
  const maxPlayers = Number(item.maxplayers?.["@_value"]) || 0;
  let players = "";
  if (minPlayers && maxPlayers && minPlayers !== maxPlayers) players = `${minPlayers}-${maxPlayers}`;
  else if (minPlayers || maxPlayers) players = `${minPlayers || maxPlayers}`;

  const minutes = Number(item.playingtime?.["@_value"]) || 0;
  const weight = parseFloat((parseFloat(String(stats?.averageweight?.["@_value"] ?? "0")) || 0).toFixed(1));

  let title: string | number | undefined = "Unknown Game";
  if (item.name) {
    if (Array.isArray(item.name)) {
      title = item.name.find((n) => n["@_type"] === "primary")?.["@_value"] || item.name[0]?.["@_value"];
    } else {
      title = item.name["@_value"];
    }
  }

  return {
    id: String(item["@_id"]),
    title: decodeEntities(String(title ?? "")),
    designer,
    artist,
    image: typeof item.image === "string" ? item.image : "",
    description: cleanBGGDescription(item.description),
    players,
    time: minutes ? `${minutes} min` : "",
    weight,
  };
}
