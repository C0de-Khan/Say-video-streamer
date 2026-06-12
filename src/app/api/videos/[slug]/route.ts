import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const video = await VideoService.getVideoBySlug(slug);

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json({ video }, { status: 200 });
  } catch (error: any) {
    console.error(`GET /api/videos/[slug] error:`, error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
