import { NextRequest, NextResponse } from "next/server";
import { getPlaylists, getPlaylistById, createPlaylist, updatePlaylist, deletePlaylist, addSongToPlaylist, removeSongFromPlaylist, togglePlaylistFavorite } from "@/lib/dataStore";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const playlist = getPlaylistById(id);
    if (playlist) {
      return NextResponse.json(playlist);
    }
    return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
  }

  const playlists = getPlaylists();
  return NextResponse.json(playlists);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, name, description, id, songId } = body;

    if (action === "create") {
      const playlist = createPlaylist(name, description || "");
      return NextResponse.json(playlist, { status: 201 });
    }

    if (action === "addSong" && id && songId) {
      const playlist = addSongToPlaylist(id, songId);
      if (playlist) {
        return NextResponse.json(playlist);
      }
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    if (action === "removeSong" && id && songId) {
      const playlist = removeSongFromPlaylist(id, songId);
      if (playlist) {
        return NextResponse.json(playlist);
      }
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    if (action === "toggleFavorite" && id) {
      const playlist = togglePlaylistFavorite(id);
      if (playlist) {
        return NextResponse.json(playlist);
      }
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, description, cover, isFavorite } = body;

    if (!id) {
      return NextResponse.json({ error: "Playlist ID is required" }, { status: 400 });
    }

    const updates: Partial<{ name: string; description: string; cover: string; isFavorite: boolean }> = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (cover !== undefined) updates.cover = cover;
    if (isFavorite !== undefined) updates.isFavorite = isFavorite;

    const playlist = updatePlaylist(id, updates);
    if (playlist) {
      return NextResponse.json(playlist);
    }
    return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Playlist ID is required" }, { status: 400 });
    }

    const success = deletePlaylist(id);
    if (success) {
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
