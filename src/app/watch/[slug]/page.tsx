import { VideoService } from "@/services/VideoService";
import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import VideoPlayer from "@/components/video/VideoPlayer";
import ViewTracker from "./ViewTracker";

// This forces Next.js to always fetch fresh data when rendering this page
export const dynamic = "force-dynamic";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const video = await VideoService.getVideoBySlug(slug);

  if (!video) {
    notFound();
  }

  // Shorts belong to the Reels page
  if (video.type === "short") {
    redirect(`/reels/${slug}`);
  }

  // Format creation date
  const uploadDate = new Date(video.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <AppShell>
      <div className="flex flex-col lg:flex-row gap-6 px-4 py-6">
        {/* Main Video Section */}
        <div className="flex-1 min-w-0">
          {/* View tracker to increment views on load */}
          <ViewTracker slug={slug} />

          {/* VideoJS player – 16:9 */}
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
            <VideoPlayer
              src={video.videoUrl}
              poster={video.thumbnailUrl}
              type="long"
              autoPlay
            />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-foreground">
            {video.title}
          </h1>

          <div className="mt-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                S
              </div>
              <div>
                <p className="font-semibold text-foreground">Say Stream</p>
                <p className="text-xs text-muted-foreground">1.2M subscribers</p>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-surface p-4 rounded-xl border border-border">
            <p className="font-semibold text-sm text-foreground">
              {video.views} views • {uploadDate}
            </p>
            <p className="mt-2 text-sm text-foreground whitespace-pre-wrap">
              {video.description || "No description provided."}
            </p>
          </div>
        </div>

        {/* Up Next Section */}
        <div className="lg:w-[350px] xl:w-[400px] shrink-0">
          <h3 className="text-lg font-bold text-foreground mb-4">Up Next</h3>
          <p className="text-sm text-muted-foreground">More videos coming soon...</p>
        </div>
      </div>
    </AppShell>
  );
}