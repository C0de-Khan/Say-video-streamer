import { notFound } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import ReelsPlayerPage from "@/components/video/ReelsPlayerPage";
import { VideoService } from "@/services/VideoService";
import { getSession } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function ReelsSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getSession();
  const { slug } = await params;

  // Load the requested short first so it plays immediately
  const video = await VideoService.getShortBySlug(slug);
  if (!video) notFound();

  // Then load up to 10 shorts starting from this one so the feed continues
  const allShorts = await VideoService.getShorts(50, 0);

  const serialized = allShorts.map((v) => ({
    _id: v._id.toString(),
    title: v.title,
    slug: v.slug,
    videoUrl: v.videoUrl,
    thumbnailUrl: v.thumbnailUrl,
    duration: v.duration ?? 0,
    views: v.views ?? 0,
    description: v.description ?? "",
    createdAt: v.createdAt.toISOString(),
  }));

  // Find the index of the requested slug so it plays first
  const startIndex = Math.max(
    serialized.findIndex((v) => v.slug === slug),
    0
  );

  return (
    <AppShell>
      <ReelsPlayerPage
        initialShorts={serialized}
        startIndex={startIndex}
        viewerId={session?.userId ?? "guest"}
      />
    </AppShell>
  );
}
