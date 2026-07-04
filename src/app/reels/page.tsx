import AppShell from "@/components/layout/AppShell";
import ReelsPlayerPage from "@/components/video/ReelsPlayerPage";
import { VideoService } from "@/services/VideoService";
import { getSession } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function ReelsPage() {
  const session = await getSession();
  const shorts = await VideoService.getShorts(10, 0);

  const serialized = shorts.map((v) => ({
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

  return (
    <AppShell>
      <ReelsPlayerPage
        initialShorts={serialized}
        startIndex={0}
        viewerId={session?.userId ?? "guest"}
      />
    </AppShell>
  );
}
