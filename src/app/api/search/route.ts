import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json({ videos: [] }, { status: 200 });
    }

    const videos = await VideoService.searchVideos(query);

    return NextResponse.json({ videos }, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
