import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BGGError, getBGGCollection, getBGGGameDetails } from "./bgg";

const xmlResponse = (xml: string, status = 200) =>
  new Response(xml, { status, headers: { "Content-Type": "application/xml" } });

describe("getBGGCollection", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("retries on HTTP 202 and succeeds when BGG returns 200", async () => {
    fetchMock
      .mockResolvedValueOnce(xmlResponse("<message>Queued</message>", 202))
      .mockResolvedValueOnce(xmlResponse("<message>Queued</message>", 202))
      .mockResolvedValueOnce(
        xmlResponse(`
          <items>
            <item objectid="13">
              <name sortindex="1">Catan</name>
              <yearpublished>1995</yearpublished>
              <image>https://example.com/catan.jpg</image>
              <thumbnail>https://example.com/catan-thumb.jpg</thumbnail>
            </item>
          </items>
        `),
      );

    const promise = getBGGCollection("alice");
    await vi.runAllTimersAsync();
    const items = await promise;

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(items).toEqual([
      {
        id: "13",
        name: "Catan",
        image: "https://example.com/catan.jpg",
        thumbnail: "https://example.com/catan-thumb.jpg",
        yearpublished: 1995,
      },
    ]);
  });

  it("throws BGGError with status 503 when BGG still returns 202 after max retries", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(xmlResponse("<message>Queued</message>", 202)));

    const promise = getBGGCollection("slowuser");
    const caught = promise.catch((err) => err);
    await vi.runAllTimersAsync();
    const err = await caught;

    expect(fetchMock).toHaveBeenCalledTimes(6); // initial + 5 retries
    expect(err).toBeInstanceOf(BGGError);
    expect((err as BGGError).status).toBe(503);
  });

  it("throws BGGError with status 404 when BGG returns an XML errors payload", async () => {
    fetchMock.mockResolvedValueOnce(
      xmlResponse(
        "<errors><error><message>Invalid username specified</message></error></errors>",
        200,
      ),
    );

    const err = await getBGGCollection("nobody").catch((e) => e);
    expect(err).toBeInstanceOf(BGGError);
    expect((err as BGGError).status).toBe(404);
    expect((err as BGGError).message).toBe("Invalid username specified");
  });

  it("deduplicates duplicate objectid entries and decodes HTML entities in names", async () => {
    fetchMock.mockResolvedValueOnce(
      xmlResponse(`
        <items>
          <item objectid="42">
            <name sortindex="1">Dungeons &amp; Dragons: &#xC9;dition &quot;Gold&quot;</name>
            <image>https://example.com/dd.jpg</image>
            <thumbnail>https://example.com/dd-t.jpg</thumbnail>
          </item>
          <item objectid="42">
            <name sortindex="1">Dungeons &amp; Dragons (second copy)</name>
          </item>
          <item objectid="99">
            <name sortindex="1">7 Wonders &ndash; Duel</name>
          </item>
        </items>
      `),
    );

    const items = await getBGGCollection("collector");
    expect(items).toEqual([
      {
        id: "42",
        name: 'Dungeons & Dragons: Édition "Gold"',
        image: "https://example.com/dd.jpg",
        thumbnail: "https://example.com/dd-t.jpg",
        yearpublished: undefined,
      },
      {
        id: "99",
        name: "7 Wonders - Duel",
        image: "",
        thumbnail: "",
        yearpublished: undefined,
      },
    ]);
  });
});

describe("getBGGGameDetails", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns an array for a single item response", async () => {
    fetchMock.mockResolvedValueOnce(
      xmlResponse(`
        <items>
          <item id="13">
            <name type="primary" value="Catan" />
          </item>
        </items>
      `),
    );

    const items = await getBGGGameDetails("13");
    expect(Array.isArray(items)).toBe(true);
    expect(items).toHaveLength(1);
    expect(items[0]["@_id"]).toBe("13");
  });

  it("returns an array for a multi-item response", async () => {
    fetchMock.mockResolvedValueOnce(
      xmlResponse(`
        <items>
          <item id="13"><name type="primary" value="Catan" /></item>
          <item id="822"><name type="primary" value="Carcassonne" /></item>
        </items>
      `),
    );

    const items = await getBGGGameDetails(["13", "822"]);
    expect(items).toHaveLength(2);
    expect(items.map((i) => i["@_id"])).toEqual(["13", "822"]);
  });
});
