import { NextRequest, NextResponse } from "next/server";
import { getPlayHistory, addPlayHistory } from "@/lib/dataStore";

export async function GET() {
  const history = getPlayHistory();
  return NextResponse.json(history);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { songId, progress } = body;

    if (!songId) {
      return NextResponse.json({ error: "Song ID is required" }, { status: 400 });
    }

    const history = addPlayHistory(songId, progress || 0);
    return NextResponse.json(history, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
