import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Video from "@/models/Video";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") ?? "20", 10);
    const skip = parseInt(searchParams.get("skip") ?? "0", 10);

    const shorts = await Video.find({ type: "short" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    const serialized = shorts.map((v) => ({
      _id: v._id.toString(),
      title: v.title,
      slug: v.slug,
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl,
      duration: v.duration ?? 0,
      views: v.views ?? 0,
      description: v.description ?? "",
      createdAt: (v.createdAt as Date).toISOString(),
    }));

    return NextResponse.json({ shorts: serialized, total: serialized.length });
  } catch (err) {
    console.error("GET /api/videos/shorts error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
