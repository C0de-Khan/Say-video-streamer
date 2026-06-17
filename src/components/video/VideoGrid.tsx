import Link from "next/link";
import VideoCard from "./VideoCard";

interface Video {
  _id?: string;
  title: string;
  slug: string;
  thumbnailUrl: string;
  duration?: number;
  views?: number;
  createdAt?: Date | string;
  channel?: string;
  type?: "short" | "long";
}

interface Props {
  videos: Video[];
}

export default function VideoGrid({ videos = [] }: Props) {
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-muted-foreground">No videos found.</p>
      </div>
    );
  }

  const shorts = videos.filter((v) => v.type === "short");
  const longVideos = videos.filter((v) => v.type !== "short");

  return (
    <div className="flex flex-col gap-10">
      {/* ── Regular Videos ── */}
      {longVideos.length > 0 && (
        <section>
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {longVideos.map((video) => (
              <VideoCard key={video.slug} {...video} />
            ))}
          </div>
        </section>
      )}

      {/* ── Shorts Section ── */}
      {shorts.length > 0 && (
        <section>
          {/* Section header */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* YouTube-style Shorts icon */}
              <svg
                viewBox="0 0 48 48"
                className="h-6 w-6 fill-red-600"
                aria-hidden="true"
              >
                <path d="M30.54 13.09a7.22 7.22 0 0 0-10.22 0l-7.22 7.22a7.22 7.22 0 0 0 0 10.22l.88.87a7.22 7.22 0 0 0 10.22 0l7.34-7.35 2.49 2.49-7.34 7.35a10.72 10.72 0 0 1-15.16 0l-.88-.88a10.72 10.72 0 0 1 0-15.16l7.22-7.22a10.72 10.72 0 0 1 15.16 0l.87.88-2.49 2.49zm-13.08 21.82a7.22 7.22 0 0 0 10.22 0l7.22-7.22a7.22 7.22 0 0 0 0-10.22l-.88-.87a7.22 7.22 0 0 0-10.22 0l-7.34 7.35-2.49-2.49 7.34-7.35a10.72 10.72 0 0 1 15.16 0l.88.88a10.72 10.72 0 0 1 0 15.16l-7.22 7.22a10.72 10.72 0 0 1-15.16 0l-.87-.88 2.49-2.49z" />
              </svg>
              <span className="text-xl font-bold text-foreground">Shorts</span>
            </div>
            <Link
              href="/reels"
              className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              View all
            </Link>
          </div>

          {/* Horizontal scroll row */}
          <div className="flex gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {shorts.map((video) => (
              <ShortsCard key={video.slug} {...video} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ── Inline Shorts Card ────────────────────────────────────────── */
function formatDuration(seconds?: number) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ShortsCard({
  title,
  thumbnailUrl,
  slug,
  duration,
}: {
  title: string;
  thumbnailUrl: string;
  slug: string;
  duration?: number;
}) {
  return (
    <Link
      href={`/reels/${slug}`}
      className="group relative w-[160px] shrink-0 sm:w-[180px]"
    >
      {/* Thumbnail – portrait */}
      <div className="relative overflow-hidden rounded-xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl || "/placeholder.svg"}
          alt={title}
          className="aspect-[9/16] w-full object-cover transition group-hover:scale-[1.03]"
        />
        {/* Duration badge */}
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          {formatDuration(duration)}
        </span>
      </div>

      {/* Title */}
      <p className="mt-2 line-clamp-2 text-xs font-medium leading-4 text-foreground">
        {title}
      </p>
    </Link>
  );
}
