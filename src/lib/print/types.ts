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
  /** Fitted to the card: names that do not fit are counted, as in "Ann Lee, Bo Diaz +2". */
  designer: string;
  artist: string;
  /** True when designer and artist each take a full row. False when they share one. */
  creditsStacked: boolean;
  /** Empty when the game has no image. */
  imageUrl: string;
  titleLostCharacters: boolean;
}

/** Sources the PDF library can load: the cover, and a blurred copy to sit behind it. */
export interface Artwork {
  image: string;
  /** Null when the blurred copy could not be made. The card then shows white behind the cover. */
  backdrop: string | null;
}

/** Image URL to its loaded artwork. Null is a failed load. */
export type ArtworkMap = Map<string, Artwork | null>;
