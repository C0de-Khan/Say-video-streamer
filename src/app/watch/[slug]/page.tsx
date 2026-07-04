import { VideoService } from "@/services/VideoService";
import { getSession } from "@/app/actions/auth";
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
  const session = await getSession();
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
      <div className="flex flex-col gap-6 px-4 py-6 lg:flex-row">
        {/* Main Video Section */}
        <div className="flex-1 min-w-0">
          {/* View tracker to increment views on load */}
          <ViewTracker slug={slug} />

          {/* VideoJS player – 16:9 */}
          <VideoPlayer
            src={video.videoUrl}
            poster={video.thumbnailUrl}
            type="long"
            autoPlay
            viewerId={session?.userId ?? "guest"}
          />

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
            {video.title}
          </h1>

          <div className="mt-4 flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                S
              </div>
              <div>
                <p className="font-semibold text-foreground">Our Tube</p>
                <p className="text-xs text-muted-foreground">1.2M subscribers</p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-surface p-4">
            <p className="font-semibold text-sm text-foreground">
              {video.views} views • {uploadDate}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">
              {video.description || "No description provided."}
            </p>
          </div>
        </div>

        {/* Up Next Section */}
        <div className="shrink-0 lg:w-[350px] xl:w-[400px]">
          <h3 className="mb-4 text-lg font-bold text-foreground">Up Next</h3>
          <p className="text-sm text-muted-foreground">More videos coming soon...</p>
        </div>
      </div>
    </AppShell>
  );
}