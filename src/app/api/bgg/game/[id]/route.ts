import { NextResponse } from "next/server";
import { BGGError } from "@/lib/bgg";
import { getGames, parseGameIds } from "@/lib/bgg-cache";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id;
  const ids = parseGameIds(id);
  if (ids.length === 0) return NextResponse.json({ error: "No valid game id" }, { status: 400 });

  try {
    const games = await getGames(ids);
    // A list of ids answers with a list. A single id answers with one game.
    if (id.includes(",")) return NextResponse.json(games);
    if (!games[0]) return NextResponse.json({ error: `Game ${ids[0]} not found` }, { status: 404 });
    return NextResponse.json(games[0]);
  } catch (error) {
    if (error instanceof BGGError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to fetch game details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
