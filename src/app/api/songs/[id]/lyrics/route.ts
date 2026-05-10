import { NextRequest, NextResponse } from "next/server";
import { getSongById } from "@/lib/dataStore";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const song = getSongById(params.id);
  if (song) {
    return NextResponse.json({
      id: song.id,
      title: song.title,
      artist: song.artist,
      lyrics: song.lyrics,
    });
  }
  return NextResponse.json({ error: "Song not found" }, { status: 404 });
}
