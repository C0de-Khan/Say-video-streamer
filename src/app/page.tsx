import AppShell from "@/components/layout/AppShell";
import CategoryChips from "@/components/video/CategoryChips";
import VideoGrid from "@/components/video/VideoGrid";
import { VideoService } from "@/services/VideoService";

// This forces Next.js to always fetch fresh data when rendering this page
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Fetch videos directly from the database through the service layer
  const videos = await VideoService.getAllVideos(20, 0);

  // Convert mongoose documents to plain objects to pass as props
  const serializedVideos = videos.map((v) => ({
    _id: v._id.toString(),
    title: v.title,
    slug: v.slug,
    thumbnailUrl: v.thumbnailUrl,
    duration: v.duration,
    views: v.views,
    type: v.type,
    createdAt: v.createdAt.toISOString(),
  }));

  return (
    <AppShell>
      <CategoryChips />
      <div className="px-4 pb-10 pt-2">
        <VideoGrid videos={serializedVideos} />
      </div>
    </AppShell>
  );
}
