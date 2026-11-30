/** The five show-or-hide switches in the sidebar. */
export interface CardSettings {
  showTitle: boolean;
  showDesigner: boolean;
  showArtist: boolean;
  showWeight: boolean;
  showDescription: boolean;
}

export type PaperId = "letter" | "a4";

/** Which back to print: the colour pattern, the black-and-white line art, or no back sheets. */
export type BackStyle = "color" | "line" | "none";

/** The strings a card shows, already cleaned and fitted. */
export interface PreparedCard {
  id: string;
  title: string;
  description: string;
  players: string;
  time: string;
  weight: number;
  designer: string;
  artist: string;
  /** Empty when the game has no image. */
  imageUrl: string;
  titleLostCharacters: boolean;
}

/** Image URL to a source the PDF library can load. Null is a failed load. */
export type ArtworkMap = Map<string, string | null>;
