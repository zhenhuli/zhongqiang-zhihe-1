import { NextRequest, NextResponse } from "next/server";
import { getSongs, getSongById, getArtists, getCategories, getSongsByArtist, getSongsByCategory } from "@/lib/dataStore";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const artist = searchParams.get("artist");
  const category = searchParams.get("category");
  const id = searchParams.get("id");

  if (id) {
    const song = getSongById(id);
    if (song) {
      return NextResponse.json(song);
    }
    return NextResponse.json({ error: "Song not found" }, { status: 404 });
  }

  if (artist) {
    const songs = getSongsByArtist(artist);
    return NextResponse.json(songs);
  }

  if (category) {
    const songs = getSongsByCategory(category);
    return NextResponse.json(songs);
  }

  const songs = getSongs();
  const artists = getArtists();
  const categories = getCategories();

  return NextResponse.json({
    songs,
    artists,
    categories,
  });
}
