import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface Props {
  title: string;
  thumbnailUrl: string;
  slug: string;
  channel?: string;
  views?: number;
  createdAt?: Date | string;
  duration?: number; // in seconds
  avatar?: string;
  type?: "short" | "long";
}

function formatDuration(seconds?: number) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideoCard({
  title,
  thumbnailUrl,
  slug,
  channel = "Say Stream",
  views = 0,
  createdAt,
  duration = 0,
  avatar,
  type = "long",
}: Props) {
  const uploadedText = createdAt
    ? formatDistanceToNow(new Date(createdAt), { addSuffix: true })
    : "Just now";

  const href = type === "short" ? `/reels/${slug}` : `/watch/${slug}`;

  return (
    <Link href={href} className="group block">
      {/* Thumbnail */}
      <div className="relative overflow-hidden rounded-xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl || "/placeholder.svg"}
          alt={title}
          className={`w-full object-cover transition group-hover:scale-[1.02] sm:rounded-xl ${
            type === "short" ? "aspect-[9/16]" : "aspect-video"
          }`}
        />
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          {formatDuration(duration)}
        </span>
        {type === "short" && (
          <span className="absolute top-1.5 right-1.5 rounded bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white shadow-sm">
            SHORTS
          </span>
        )}
      </div>

      {/* Meta */}
      <div className="mt-3 flex gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt={channel} className="h-full w-full object-cover" />
          ) : (
            channel.charAt(0)
          )}
        </span>

        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-medium leading-5 text-foreground">
            {title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">{channel}</p>
          <p className="text-xs text-muted-foreground">
            {views} views • {uploadedText}
          </p>
        </div>
      </div>
    </Link>
  );
}
