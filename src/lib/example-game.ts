import type { NormalizedGame } from "./normalizer";

/**
 * The game the preview shows before a BGG username is entered, so the card
 * switches can be tried right away. It is not a real game, so nobody mistakes
 * it for part of their collection: it is this app, credited to the people who
 * made it. The cover is drawn by scripts/make-example-cover.test.tsx.
 */
export function exampleGame(description: string): NormalizedGame {
  return {
    id: "example",
    title: "Shelf Shuffler",
    designer: "Laura Navarro Lora",
    artist: "José Luis Zapata De Santiago",
    image: "/landing/shelf-shuffler-box.jpg",
    description,
    players: "1-4",
    time: "20 min",
    weight: 1.2,
  };
}
