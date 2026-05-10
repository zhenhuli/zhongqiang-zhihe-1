import { NextRequest, NextResponse } from "next/server";

const AUDIO_SAMPLES: Record<string, string> = {
  "1": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "2": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "3": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  "4": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "5": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  "6": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  "7": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  "8": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const audioUrl = AUDIO_SAMPLES[id];

  if (!audioUrl) {
    return NextResponse.json({ error: "Audio not found" }, { status: 404 });
  }

  try {
    console.log("Proxying audio request for ID:", id, "URL:", audioUrl);
    
    const response = await fetch(audioUrl, {
      headers: {
        "Range": request.headers.get("Range") || "",
      },
    });
    
    if (!response.ok) {
      console.error("Failed to fetch audio, status:", response.status);
      return NextResponse.json(
        { error: "Failed to fetch audio" },
        { status: response.status }
      );
    }

    const headers = new Headers(response.headers);
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "public, max-age=86400");

    return new NextResponse(response.body, {
      status: response.status,
      headers,
    });
  } catch (error) {
    console.error("Audio proxy error:", error);
    return NextResponse.json(
      { error: "Audio proxy failed" },
      { status: 500 }
    );
  }
}
