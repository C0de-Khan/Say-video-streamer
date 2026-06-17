"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  ChevronUp,
  ChevronDown,
  VideoOff,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
export interface ShortVideo {
  _id: string;
  title: string;
  slug: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  views: number;
  description: string;
  createdAt: string;
}

interface Props {
  /** Initial list of shorts fetched server-side */
  initialShorts: ShortVideo[];
  /** Index of the video that should play first */
  startIndex?: number;
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function fmtViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

// ─────────────────────────────────────────────
// Single-video slide
// ─────────────────────────────────────────────
function VideoSlide({
  video,
  active,
  muted,
  onToggleMute,
  liked,
  onToggleLike,
}: {
  video: ShortVideo;
  active: boolean;
  muted: boolean;
  onToggleMute: () => void;
  liked: boolean;
  onToggleLike: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const uploadedText = formatDistanceToNow(new Date(video.createdAt), {
    addSuffix: true,
  });

  // Play / pause when slide becomes active
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (active) {
      el.currentTime = 0;
      el.play().catch(() => {
        // Autoplay blocked — user must tap
        setPaused(true);
      });
    } else {
      el.pause();
    }
  }, [active]);

  // Sync mute state
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  function handleTap() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-black">
      {/* ── Video ── */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.thumbnailUrl}
        loop
        playsInline
        muted={muted}
        onClick={handleTap}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        className="absolute inset-0 h-full w-full object-contain"
        aria-label={video.title}
      />

      {/* Tap-to-play indicator */}
      {paused && active && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
            {/* Play icon */}
            <svg
              viewBox="0 0 24 24"
              className="h-8 w-8 translate-x-0.5 fill-white"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}

      {/* ── Right action bar ── */}
      <div className="absolute bottom-28 right-3 z-10 flex flex-col items-center gap-6">
        {/* Like */}
        <button
          onClick={onToggleLike}
          className="flex flex-col items-center gap-1"
          aria-label={liked ? "Unlike" : "Like"}
        >
          <Heart
            className={`h-8 w-8 drop-shadow-lg transition-transform active:scale-125 ${
              liked ? "fill-red-500 text-red-500" : "fill-white/20 text-white"
            }`}
          />
          <span className="text-[11px] font-semibold text-white drop-shadow">
            {fmtViews((video.views ?? 0) + (liked ? 1 : 0))}
          </span>
        </button>

        {/* Comment */}
        <button className="flex flex-col items-center gap-1" aria-label="Comment">
          <MessageCircle className="h-8 w-8 fill-white/20 text-white drop-shadow-lg" />
          <span className="text-[11px] font-semibold text-white drop-shadow">0</span>
        </button>

        {/* Share */}
        <button className="flex flex-col items-center gap-1" aria-label="Share">
          <Share2 className="h-7 w-7 text-white drop-shadow-lg" />
          <span className="text-[11px] font-semibold text-white drop-shadow">Share</span>
        </button>

        {/* Mute toggle */}
        <button onClick={onToggleMute} aria-label={muted ? "Unmute" : "Mute"}>
          {muted ? (
            <VolumeX className="h-7 w-7 text-white drop-shadow-lg" />
          ) : (
            <Volume2 className="h-7 w-7 text-white drop-shadow-lg" />
          )}
        </button>
      </div>

      {/* ── Bottom meta overlay ── */}
      <div className="absolute bottom-6 left-0 right-16 z-10 px-4">
        {/* Channel row */}
        <div className="mb-1.5 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-bold text-white ring-2 ring-white/30">
            S
          </div>
          <span className="text-sm font-semibold text-white drop-shadow">
            Say Stream
          </span>
        </div>

        {/* Title */}
        <p className="line-clamp-2 text-sm font-medium leading-snug text-white drop-shadow-md">
          {video.title}
        </p>

        {/* Meta */}
        <p className="mt-1 text-xs text-white/70">
          {fmtViews(video.views ?? 0)} views • {uploadedText}
        </p>

        {/* Description */}
        {video.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-white/60">
            {video.description}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// End-of-feed screen
// ─────────────────────────────────────────────
function EndScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-black px-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10">
        <VideoOff className="h-10 w-10 text-white/70" />
      </div>
      <div>
        <p className="text-xl font-bold text-white">Hết video rồi!</p>
        <p className="mt-2 text-sm text-white/60">
          Hiện tại không còn video shorts nào nữa. Hãy quay lại sau hoặc xem lại từ đầu.
        </p>
      </div>
      <button
        onClick={onRestart}
        className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90 active:scale-95"
      >
        Xem lại từ đầu
      </button>
      <Link
        href="/"
        className="text-sm text-white/60 underline underline-offset-2 hover:text-white"
      >
        Về trang chủ
      </Link>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
const PAGE_SIZE = 10;

export default function ReelsPlayerPage({ initialShorts, startIndex = 0 }: Props) {
  const [shorts, setShorts] = useState<ShortVideo[]>(initialShorts);
  const [current, setCurrent] = useState(startIndex);
  const [muted, setMuted] = useState(false);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [exhausted, setExhausted] = useState(initialShorts.length === 0);
  const [showEnd, setShowEnd] = useState(false);

  // Track skip offset for pagination
  const skipRef = useRef(initialShorts.length);

  // ── Fetch more shorts ──────────────────────
  const fetchMore = useCallback(async () => {
    if (loading || exhausted) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/videos/shorts?limit=${PAGE_SIZE}&skip=${skipRef.current}`
      );
      if (!res.ok) throw new Error("fetch failed");
      const data: { shorts: ShortVideo[] } = await res.json();
      if (data.shorts.length === 0) {
        setExhausted(true);
      } else {
        setShorts((prev) => [...prev, ...data.shorts]);
        skipRef.current += data.shorts.length;
      }
    } catch {
      // Silently fail – user can still watch what's loaded
    } finally {
      setLoading(false);
    }
  }, [loading, exhausted]);

  // Pre-fetch when approaching the end
  useEffect(() => {
    if (shorts.length === 0) return;
    if (current >= shorts.length - 3 && !exhausted) {
      fetchMore();
    }
  }, [current, shorts.length, exhausted, fetchMore]);

  // ── Navigation ─────────────────────────────
  function goNext() {
    if (current < shorts.length - 1) {
      setCurrent((c) => c + 1);
      setShowEnd(false);
    } else if (exhausted) {
      setShowEnd(true);
    }
    // else: fetchMore is in progress, wait
  }

  function goBack() {
    if (showEnd) {
      setShowEnd(false);
      return;
    }
    if (current > 0) setCurrent((c) => c - 1);
  }

  // ── Touch / wheel swipe detection ──────────
  const touchStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartY.current === null) return;
    const delta = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(delta) > 50) {
      delta > 0 ? goNext() : goBack();
    }
    touchStartY.current = null;
  }

  function handleWheel(e: React.WheelEvent) {
    if (Math.abs(e.deltaY) < 30) return;
    e.preventDefault();
    e.deltaY > 0 ? goNext() : goBack();
  }

  // ── Keyboard nav ───────────────────────────
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") goNext();
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") goBack();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, shorts.length, exhausted, showEnd]);

  // ── Empty state (no shorts in DB) ──────────
  if (shorts.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-6 bg-black px-8 text-center">
        <VideoOff className="h-16 w-16 text-white/40" />
        <div>
          <p className="text-xl font-bold text-white">Chưa có Shorts nào</p>
          <p className="mt-2 text-sm text-white/60">
            Hãy upload video ngắn (dưới 60 giây, dọc) để chúng xuất hiện ở đây.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    // Full-screen black stage — no AppShell chrome
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* ── Back to site ── */}
      <Link
        href="/"
        className="absolute left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
        aria-label="Về trang chủ"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>

      {/* ── Nav arrows (desktop) ── */}
      <button
        onClick={goBack}
        disabled={current === 0 && !showEnd}
        className="absolute left-1/2 top-4 z-50 -translate-x-1/2 hidden lg:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-30"
        aria-label="Video trước"
      >
        <ChevronUp className="h-5 w-5" />
      </button>
      <button
        onClick={goNext}
        className="absolute bottom-4 left-1/2 z-50 -translate-x-1/2 hidden lg:flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
        aria-label="Video tiếp theo"
      >
        <ChevronDown className="h-5 w-5" />
      </button>

      {/* ── Video counter chip ── */}
      <div className="absolute right-4 top-4 z-50 rounded-full bg-black/40 px-3 py-1 text-xs text-white backdrop-blur-sm">
        {showEnd ? "Hết" : `${current + 1} / ${shorts.length}${!exhausted ? "+" : ""}`}
      </div>

      {/* ── Portrait stage ── */}
      <div className="relative h-full w-full max-w-sm">
        {showEnd ? (
          <EndScreen onRestart={() => { setCurrent(0); setShowEnd(false); }} />
        ) : (
          <VideoSlide
            key={shorts[current].slug}
            video={shorts[current]}
            active={true}
            muted={muted}
            onToggleMute={() => setMuted((m) => !m)}
            liked={!!likes[shorts[current].slug]}
            onToggleLike={() =>
              setLikes((l) => ({
                ...l,
                [shorts[current].slug]: !l[shorts[current].slug],
              }))
            }
          />
        )}

        {/* Loading indicator when fetching more */}
        {loading && (
          <div className="pointer-events-none absolute bottom-20 left-1/2 z-50 -translate-x-1/2">
            <div className="h-1 w-16 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-1/2 animate-[slide_1s_ease-in-out_infinite] rounded-full bg-white" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
