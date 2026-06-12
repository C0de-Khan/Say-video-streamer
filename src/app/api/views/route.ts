import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { slug } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const updatedVideo = await VideoService.incrementVideoViews(slug);

    if (!updatedVideo) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, views: updatedVideo.views }, { status: 200 });
  } catch (error: any) {
    console.error("POST /api/views error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
