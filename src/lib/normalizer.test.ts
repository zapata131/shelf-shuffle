import { describe, expect, it } from "vitest";
import { cleanBGGDescription, normalizeBGGGame } from "./normalizer";

const value = (v: string | number) => ({ "@_value": String(v) });

describe("normalizeBGGGame", () => {
  it("reads a complete game", () => {
    const game = normalizeBGGGame({
      "@_id": "13",
      name: [{ "@_type": "primary", ...value("Catan") }, { "@_type": "alternate", ...value("Die Siedler") }],
      image: "https://cf.geekdo-images.com/pic.png",
      description: "Trade &amp; build.&#10;&#10;Win at ten points.",
      minplayers: value(3),
      maxplayers: value(4),
      playingtime: value(120),
      link: [
        { "@_type": "boardgamedesigner", ...value("Klaus Teuber") },
        { "@_type": "boardgameartist", ...value("Volkan Baga") },
      ],
      statistics: { ratings: { averageweight: value("2.2871") } },
    });
    expect(game).toEqual({
      id: "13",
      title: "Catan",
      designer: "Klaus Teuber",
      artist: "Volkan Baga",
      image: "https://cf.geekdo-images.com/pic.png",
      description: "Trade & build. Win at ten points.",
      players: "3-4",
      time: "120 min",
      weight: 2.3,
    });
  });

  it("leaves missing values empty instead of inventing placeholders", () => {
    const game = normalizeBGGGame({ "@_id": 99, name: value("Bare") });
    expect(game).toEqual({ id: "99", title: "Bare", designer: "", artist: "", image: "", description: "", players: "", time: "", weight: 0 });
  });

  it("keeps every designer and artist, and drops BGG's uncredited placeholder", () => {
    const game = normalizeBGGGame({
      "@_id": 1,
      name: value("Brass"),
      link: [
        { "@_type": "boardgamedesigner", ...value("Gavan Brown") },
        { "@_type": "boardgamedesigner", ...value("Matt Tolman") },
        { "@_type": "boardgamedesigner", ...value("Martin Wallace") },
        { "@_type": "boardgameartist", ...value("(Uncredited)") },
      ],
    });
    expect(game.designer).toBe("Gavan Brown, Matt Tolman, Martin Wallace");
    expect(game.artist).toBe("");
  });

  it("writes a single player count once", () => {
    expect(normalizeBGGGame({ "@_id": "1", name: value("Solo"), minplayers: value(2), maxplayers: value(2) }).players).toBe("2");
  });
});

describe("cleanBGGDescription", () => {
  it("keeps 300 characters, strips tags and decodes numeric entities", () => {
    expect(cleanBGGDescription("<b>Caf&#233;</b> &#xE9;t&eacute;")).toBe("Café ét&eacute;");
    expect(cleanBGGDescription("x".repeat(500))).toHaveLength(300);
  });
});
