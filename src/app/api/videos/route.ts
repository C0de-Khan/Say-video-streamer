import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit")
      ? parseInt(searchParams.get("limit") as string, 10)
      : 20;
    const skip = searchParams.get("skip")
      ? parseInt(searchParams.get("skip") as string, 10)
      : 0;

    const videos = await VideoService.getAllVideos(limit, skip);

    return NextResponse.json({ videos }, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/videos error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
