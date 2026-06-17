import { connectDB } from "@/lib/mongodb";
import Video from "@/models/Video";
import ReelsPlayerPage from "@/components/video/ReelsPlayerPage";

export const dynamic = "force-dynamic";

export default async function ReelsPage() {
  await connectDB();

  const shorts = await Video.find({ type: "short" })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()
    .exec();

  const serialized = shorts.map((v) => ({
    _id: (v._id as { toString(): string }).toString(),
    title: v.title,
    slug: v.slug,
    videoUrl: v.videoUrl,
    thumbnailUrl: v.thumbnailUrl,
    duration: v.duration ?? 0,
    views: v.views ?? 0,
    description: v.description ?? "",
    createdAt: (v.createdAt as Date).toISOString(),
  }));

  // Pick a random starting video for variety
  const startIndex = serialized.length > 0
    ? Math.floor(Math.random() * serialized.length)
    : 0;

  return <ReelsPlayerPage initialShorts={serialized} startIndex={startIndex} />;
}
