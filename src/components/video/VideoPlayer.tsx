"use client";

import VideoJsPlayer from "./VideoJsPlayer";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  type?: "short" | "long";
  autoPlay?: boolean;
  loop?: boolean;
  className?: string;
  viewerId?: string | null;
}

export default function VideoPlayer({
  src,
  poster,
  type = "long",
  autoPlay = false,
  loop = false,
  className = "",
  viewerId,
}: VideoPlayerProps) {
  const isShort = type === "short";

  return (
    <section
      className={`group relative w-full overflow-hidden rounded-2xl border border-border bg-black shadow-2xl ${
        isShort ? "aspect-[9/16]" : "aspect-video min-h-[360px] lg:min-h-[520px]"
      } ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      <VideoJsPlayer
        src={src}
        poster={poster}
        type={type}
        autoPlay={autoPlay}
        loop={loop}
        controls
        viewerId={viewerId}
        preferenceScope={type}
        className="absolute inset-0 h-full w-full [&_.video-js]:h-full [&_.video-js]:w-full [&_.video-js]:bg-black [&_.video-js]:outline-none [&_.vjs-tech]:object-contain [&_.vjs-control-bar]:z-20 [&_.vjs-control-bar]:opacity-100"
      />
    </section>
  );
}
