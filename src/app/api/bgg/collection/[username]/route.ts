import { NextResponse } from "next/server";
import { BGGError, getBGGCollection } from "@/lib/bgg";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const username = (await params).username;

  try {
    const collection = await getBGGCollection(username);
    return NextResponse.json(collection);
  } catch (error) {
    if (error instanceof BGGError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch collection" },
      { status: 500 }
    );
  }
}
