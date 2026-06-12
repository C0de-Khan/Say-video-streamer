import AppShell from "@/components/layout/AppShell";
import VideoGrid from "@/components/video/VideoGrid";
import { VideoService } from "@/services/VideoService";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || "";
  
  const videos = query ? await VideoService.searchVideos(query) : [];

  const serializedVideos = videos.map((v) => ({
    _id: v._id.toString(),
    title: v.title,
    slug: v.slug,
    thumbnailUrl: v.thumbnailUrl,
    duration: v.duration,
    views: v.views,
    createdAt: v.createdAt.toISOString(),
  }));

  return (
    <AppShell>
      <div className="px-4 py-6">
        <h1 className="text-xl font-bold text-foreground">
          {query ? `Search results for "${query}"` : "Search Videos"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {query
            ? `Found ${videos.length} videos.`
            : "Enter a search query to find videos."}
        </p>
        <div className="mt-6">
          <VideoGrid videos={serializedVideos} />
        </div>
      </div>
    </AppShell>
  );
}
