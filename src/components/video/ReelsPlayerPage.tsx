// @ts-nocheck

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Share2,
  VideoOff,
  ThumbsUp,
  ChevronUp,
  ChevronDown,
  MoreVertical,
  Volume2,
  VolumeX,
  BookmarkPlus,
  Flag,
  MessageSquareOff,
  X,
  AlignLeft,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import VideoJsPlayer from "./VideoJsPlayer";
import {
  DEFAULT_PLAYER_PREFERENCE,
  loadPlayerPreference,
  savePlayerPreference,
  toggleMutePreference,
  updatePreferenceFromVolumeChange,
  type PlayerPreference,
} from "@/lib/playerPreferences";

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
  initialShorts: ShortVideo[];
  startIndex?: number;
  viewerId?: string | null;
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
// Volume slider — embedded inside video, top-left
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
// Volume control — horizontal pill (YouTube Shorts style)
//
// Thiết kế state:
//   • `volume`  = mức âm lượng THỰC (0–1), KHÔNG bao giờ bị set về 0 khi mute
//   • `muted`   = boolean tắt tiếng độc lập với volume
//
// Nhờ vậy:
//   - Khi đang muted, slider vẫn hiển thị volume thực (mờ) → người dùng thấy
//     mức sẽ quay lại khi unmute
//   - Kéo slider khi đang muted → tự unmute + áp dụng giá trị mới
//   - Nhấn icon → toggle mute/unmute, volume không thay đổi
// ─────────────────────────────────────────────
function VolumeControl({
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
}: {
  volume: number;
  muted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function openSlider() {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setExpanded(true);
  }
  function closeSlider() {
    hideTimer.current = setTimeout(() => setExpanded(false), 600);
  }

  function handleSliderChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseFloat(e.target.value);
    // Luôn cập nhật volume thực — slider KHÔNG bị khóa bởi trạng thái muted
    onVolumeChange(v);
    // Nếu đang muted và kéo lên → tự unmute
    if (muted && v > 0) onToggleMute();
  }

  // Slider luôn phản ánh volume thực, KHÔNG dùng 0 khi muted
  const sliderValue = volume;
  // Fill bar mờ đi khi muted để báo hiệu đang tắt tiếng
  const fillOpacity = muted ? 0.4 : 1;
  const Icon = muted ? VolumeX : volume === 0 ? VolumeX : Volume2;

  return (
    <div
      className="flex items-center gap-1.5 rounded-full bg-black/50 px-1.5 py-1 backdrop-blur-sm transition-all duration-200"
      onMouseEnter={openSlider}
      onMouseLeave={closeSlider}
      onFocusCapture={openSlider}
      onBlurCapture={closeSlider}
    >
      {/* Mute toggle — chỉ toggle muted, không đụng volume */}
      <button
        onClick={onToggleMute}
        aria-label={muted ? "Bật âm" : "Tắt tiếng"}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/20"
      >
        <Icon className="h-4 w-4" />
      </button>

      {/* Horizontal slider — chỉ hiện khi expanded */}
      <div
        className={`flex items-center gap-1.5 overflow-hidden transition-all duration-200 ${
          expanded ? "w-24 opacity-100" : "w-0 opacity-0"
        }`}
      >
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={sliderValue}
          onChange={handleSliderChange}
          aria-label="Âm lượng"
          className="h-1 w-full cursor-pointer appearance-none rounded-full
            [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-white
            [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3
            [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0
            [&::-moz-range-thumb]:bg-white"
          style={{
            // Fill trắng đến vị trí hiện tại; mờ khi muted để user biết đang tắt tiếng
            background: `linear-gradient(to right,
              rgba(255,255,255,${fillOpacity}) ${sliderValue * 100}%,
              rgba(255,255,255,0.25) ${sliderValue * 100}%)`,
          }}
        />
        {/* Phần trăm — mờ khi muted */}
        <span
          className="w-6 shrink-0 text-right text-[10px] font-semibold tabular-nums text-white transition-opacity"
          style={{ opacity: fillOpacity }}
        >
          {Math.round(sliderValue * 100)}
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Description panel (right side, like YT Shorts)
// ─────────────────────────────────────────────
function DescriptionPanel({
  video,
  onClose,
}: {
  video: ShortVideo;
  onClose: () => void;
}) {
  const uploadedText = formatDistanceToNow(new Date(video.createdAt), { addSuffix: true });

  return (
    <div className="flex h-full w-72 flex-col rounded-2xl border border-border bg-background shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-sm font-semibold text-foreground">Mô tả</span>
        <button
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-surface-hover"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-3 border-b border-border px-4 py-3">
        <div className="flex-1 rounded-xl bg-muted px-3 py-2 text-center">
          <p className="text-base font-bold text-foreground">{fmtViews(video.views)}</p>
          <p className="text-[10px] text-muted-foreground">Lượt xem</p>
        </div>
        <div className="flex-1 rounded-xl bg-muted px-3 py-2 text-center">
          <p className="text-base font-bold text-foreground">
            {new Date(video.createdAt).getFullYear()}
          </p>
          <p className="text-[10px] text-muted-foreground">{uploadedText}</p>
        </div>
      </div>

      {/* Description body */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <p className="text-sm font-semibold text-foreground">{video.title}</p>
        {video.description && (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {video.description}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// More menu (⋮) — embedded inside video, top-right
// ─────────────────────────────────────────────
function MoreMenu({ onDescription }: { onDescription: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const items = [
    {
      icon: <AlignLeft className="h-4 w-4" />,
      label: "Mô tả",
      action: () => { setOpen(false); onDescription(); },
    },
    {
      icon: <BookmarkPlus className="h-4 w-4" />,
      label: "Lưu vào playlist",
      action: () => setOpen(false),
    },
    {
      icon: <MessageSquareOff className="h-4 w-4" />,
      label: "Không đề xuất kênh này",
      action: () => setOpen(false),
    },
    {
      icon: <Flag className="h-4 w-4" />,
      label: "Báo cáo",
      action: () => setOpen(false),
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Thêm tùy chọn"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-56 origin-top-right rounded-xl border border-border bg-background shadow-xl">
          {items.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className="flex w-full items-center gap-3 px-4 py-3 text-sm text-foreground transition hover:bg-surface-hover first:rounded-t-xl last:rounded-b-xl"
            >
              <span className="text-muted-foreground">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Progress bar
// ─────────────────────────────────────────────
function ProgressBar({
  progress,
  onSeek,
}: {
  progress: number;
  onSeek: (ratio: number) => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const bar = barRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  }

  return (
    <div
      ref={barRef}
      onClick={seek}
      className="group absolute bottom-0 left-0 right-0 h-1 cursor-pointer bg-white/20 transition-all hover:h-2"
    >
      <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
    </div>
  );
}

// ─────────────────────────────────────────────
// Single-video slide
// ─────────────────────────────────────────────
function VideoSlide({
  video,
  active,
  volume,
  muted,
  lastVolume,
  onVolumeChange,
  onToggleMute,
  onDescription,
}: {
  video: ShortVideo;
  active: boolean;
  volume: number;
  muted: boolean;
  lastVolume: number;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onDescription: () => void;
}) {
  const [player, setPlayer] = useState<any>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const uploadedText = formatDistanceToNow(new Date(video.createdAt), { addSuffix: true });

  useEffect(() => {
    const currentPlayer = player;
    if (!currentPlayer) return;
    if (typeof currentPlayer.isDisposed === "function" && currentPlayer.isDisposed()) return;

    const syncPlayback = () => {
      if (typeof currentPlayer.isDisposed === "function" && currentPlayer.isDisposed()) return;

      if (active) {
        if (typeof currentPlayer.currentTime === "function") {
          currentPlayer.currentTime(0);
        }
        const playback = typeof currentPlayer.play === "function" ? currentPlayer.play() : undefined;
        playback?.catch(() => setPaused(true));
      } else if (typeof currentPlayer.pause === "function") {
        currentPlayer.pause();
      }
    };

    if (typeof currentPlayer.ready === "function") {
      currentPlayer.ready(syncPlayback);
    } else {
      syncPlayback();
    }
  }, [active, player]);

  useEffect(() => {
    const currentPlayer = player;
    if (!currentPlayer) return;
    if (typeof currentPlayer.isDisposed === "function" && currentPlayer.isDisposed()) return;
    const appliedVolume = muted && volume === 0 ? lastVolume : volume;
    if (typeof currentPlayer.volume === "function") {
      currentPlayer.volume(appliedVolume);
    }
    if (typeof currentPlayer.muted === "function") {
      currentPlayer.muted(muted);
    }
  }, [volume, muted, lastVolume, player]);

  function handleSeek(ratio: number) {
    const currentPlayer = player;
    if (!currentPlayer) return;
    if (typeof currentPlayer.isDisposed === "function" && currentPlayer.isDisposed()) return;
    const duration = typeof currentPlayer.duration === "function" ? currentPlayer.duration() : 0;
    if (!duration || typeof currentPlayer.currentTime !== "function") return;
    const applySeek = () => currentPlayer.currentTime(ratio * duration);

    if (typeof currentPlayer.ready === "function") {
      currentPlayer.ready(applySeek);
    } else {
      applySeek();
    }
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-black">
      <VideoJsPlayer
        src={video.videoUrl}
        poster={video.thumbnailUrl}
        type="short"
        autoPlay
        loop
        muted={muted}
        controls={false}
        preferenceScope="short"
        className="absolute inset-0 h-full w-full [&_.video-js]:h-full [&_.video-js]:w-full [&_.vjs-tech]:object-cover"
        onReady={(videoJsPlayer) => {
          setPlayer(videoJsPlayer);
          const currentPlayer: any = videoJsPlayer;
          const onTime = () => {
            const duration = typeof currentPlayer.duration === "function" ? currentPlayer.duration() : 0;
            const currentTime = typeof currentPlayer.currentTime === "function" ? currentPlayer.currentTime() : 0;
            if (!duration || currentTime === undefined) return;
            setProgress(currentTime / duration);
          };
          onTime();
          currentPlayer.on?.("timeupdate", onTime);
          currentPlayer.on?.("play", () => setPaused(false));
          currentPlayer.on?.("pause", () => setPaused(true));
          currentPlayer.on?.("click", () => {
            if (currentPlayer.paused?.()) {
              const playback = currentPlayer.play?.();
              playback?.catch(() => setPaused(true));
            } else {
              currentPlayer.pause?.();
            }
          });
        }}
      />

      {/* Play indicator */}
      {paused && active && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
            <svg viewBox="0 0 24 24" className="h-7 w-7 translate-x-0.5 fill-white" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}

      {/* ── Embedded top controls (Volume left, More right) ── */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-2 pt-2">
        <VolumeControl
          volume={volume}
          muted={muted}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
        />
        <MoreMenu onDescription={onDescription} />
      </div>

      {/* Bottom gradient */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/75 to-transparent" />

      {/* Bottom meta */}
      <div className="absolute bottom-2 left-0 right-0 z-10 px-3 pb-1">
        {/* Channel row */}
        <div className="mb-1.5 flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground ring-2 ring-white/30">
            S
          </div>
          <span className="text-sm font-semibold text-white drop-shadow">Our Tube</span>
        </div>

        {/* Title */}
        <p className="line-clamp-2 text-sm font-medium leading-snug text-white drop-shadow-md">
          {video.title}
        </p>

        {/* Stats */}
        <p className="mt-0.5 text-xs text-white/70">
          {fmtViews(video.views ?? 0)} lượt xem • {uploadedText}
        </p>

        {/* Description preview — tap to open full panel */}
        {video.description && (
          <button
            onClick={onDescription}
            className="mt-1 flex items-center gap-1 text-left"
          >
            <p className="line-clamp-1 text-xs text-white/60 hover:text-white/80 transition">
              {video.description}
            </p>
          </button>
        )}
      </div>

      {/* Progress bar */}
      <ProgressBar progress={progress} onSeek={handleSeek} />
    </div>
  );
}

// ─────────────────────────────────────────────
// End-of-feed screen
// ─────────────────────────────────────────────
function EndScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-black/90 px-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10">
        <VideoOff className="h-10 w-10 text-white/60" />
      </div>
      <div>
        <p className="text-xl font-bold text-white">Hết video rồi!</p>
        <p className="mt-2 text-sm text-white/60">
          Không còn Shorts nào nữa. Xem lại từ đầu hoặc về trang chủ.
        </p>
      </div>
      <button
        onClick={onRestart}
        className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-white/90 active:scale-95"
      >
        Xem lại từ đầu
      </button>
      <Link href="/" className="text-sm text-white/50 underline underline-offset-2 hover:text-white">
        Về trang chủ
      </Link>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
const PAGE_SIZE = 10;

export default function ReelsPlayerPage({ initialShorts, startIndex = 0, viewerId }: Props) {
  const [shorts, setShorts] = useState<ShortVideo[]>(initialShorts);
  const [current, setCurrent] = useState(startIndex);
  
  // 1. BỎ DEFAULT_PLAYER_PREFERENCE. Khởi tạo trực tiếp bằng loadPlayerPreference ("short" scope)
  // Việc truyền vào callback function () => giúp hàm chỉ chạy 1 lần lúc render ban đầu
  const [preference, setPreference] = useState<PlayerPreference>(() => 
    loadPlayerPreference(viewerId, "short")
  );
  
  // 2. Khởi tạo preferenceRef để nắm giữ state mới nhất (Giống VideoJsPlayer)
  const preferenceRef = useRef<PlayerPreference>(preference);

  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [exhausted, setExhausted] = useState(initialShorts.length === 0);
  const [showEnd, setShowEnd] = useState(false);
  const [showDesc, setShowDesc] = useState(false);

  const skipRef = useRef(initialShorts.length);
  const trackedSlugs = useRef<Set<string>>(new Set());

  // 3. Cập nhật state + ref khi viewerId thay đổi
  useEffect(() => {
    const loadedPref = loadPlayerPreference(viewerId, "short");
    setPreference(loadedPref);
    preferenceRef.current = loadedPref;
  }, [viewerId]);

  // BỎ QUA HOÀN TOÀN `useEffect` auto save trước đây:
  // useEffect(() => { savePlayerPreference(...) }, [viewerId, preference]);

  // 4. Các Handler cập nhật đồng thời (Ref -> State -> LocalStorage)
  const handleVolumeChange = useCallback((v: number) => {
    const nextPref = updatePreferenceFromVolumeChange(preferenceRef.current, v);
    preferenceRef.current = nextPref; // Cập nhật Ref ngay lập tức để không bị Stale State
    setPreference(nextPref);          // Cập nhật State để re-render UI
    savePlayerPreference(viewerId, nextPref, "short"); // Lưu độc lập vào scope "short"
  }, [viewerId]);

  const handleToggleMute = useCallback(() => {
    const nextPref = toggleMutePreference(preferenceRef.current);
    preferenceRef.current = nextPref;
    setPreference(nextPref);
    savePlayerPreference(viewerId, nextPref, "short");
  }, [viewerId]);

  // ── View tracking — gọi POST /api/views khi video active thay đổi ──
  useEffect(() => {
    if (shorts.length === 0 || showEnd) return;
    const slug = shorts[current]?.slug;
    if (!slug || trackedSlugs.current.has(slug)) return;
    trackedSlugs.current.add(slug);

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch((err) => console.error("Failed to track view:", err));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, showEnd]);

  // ── Fetch more ────────────────────────────
  const fetchMore = useCallback(async () => {
    if (loading || exhausted) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/videos/shorts?limit=${PAGE_SIZE}&skip=${skipRef.current}`);
      if (!res.ok) throw new Error("fetch failed");
      const data: { shorts: ShortVideo[] } = await res.json();
      if (data.shorts.length === 0) {
        setExhausted(true);
      } else {
        setShorts((prev) => [...prev, ...data.shorts]);
        skipRef.current += data.shorts.length;
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [loading, exhausted]);

  useEffect(() => {
    if (shorts.length === 0) return;
    if (current >= shorts.length - 3 && !exhausted) fetchMore();
  }, [current, shorts.length, exhausted, fetchMore]);

  // ── Navigation ────────────────────────────
  function goNext() {
    setShowDesc(false);
    if (current < shorts.length - 1) { setCurrent((c) => c + 1); setShowEnd(false); }
    else if (exhausted) setShowEnd(true);
  }
  function goBack() {
    setShowDesc(false);
    if (showEnd) { setShowEnd(false); return; }
    if (current > 0) setCurrent((c) => c - 1);
  }

  // ── Wheel ─────────────────────────────────
  const wheelCooldown = useRef(false);
  function handleWheel(e: React.WheelEvent) {
  // Không chặn hành vi mặc định nếu đang cuộn bên trong bảng Mô tả (Description Panel)
  if ((e.target as HTMLElement).closest('.overflow-y-auto')) return;

  //e.preventDefault();
  if (wheelCooldown.current) return;

  // 1. Tăng ngưỡng deltaY từ 20 lên 60-80 để tránh việc vô tình chạm nhẹ cũng nhảy video
  if (Math.abs(e.deltaY) < 70) return;
  wheelCooldown.current = true;
  e.deltaY > 0 ? goNext() : goBack();

  // 2. Tăng thời gian cooldown từ 600ms lên 800ms - 1000ms
  // Thời gian này tương ứng với thời gian hiệu ứng chuyển cảnh của video kết thúc
  setTimeout(() => {
    wheelCooldown.current = false;
  }, 900);
  }

  // ── Touch ─────────────────────────────────
  const touchStartY = useRef<number | null>(null);
  function handleTouchStart(e: React.TouchEvent) { touchStartY.current = e.touches[0].clientY; }
  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartY.current === null) return;
    const delta = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(delta) > 50) delta > 0 ? goNext() : goBack();
    touchStartY.current = null;
  }

  // ── Keyboard ──────────────────────────────
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") goNext();
      if (e.key === "ArrowUp"   || e.key === "ArrowLeft")  goBack();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, shorts.length, exhausted, showEnd]);

  // ── Empty state ───────────────────────────
  if (shorts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-24 px-8 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <VideoOff className="h-10 w-10 text-muted-foreground" />
        </div>
        <div>
          <p className="text-xl font-bold text-foreground">Chưa có Shorts nào</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Hãy upload video ngắn (dưới 60 giây, dọc) để chúng xuất hiện ở đây.
          </p>
        </div>
        <Link href="/upload" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
          Upload ngay
        </Link>
      </div>
    );
  }

  const isNavUpDisabled = current === 0 && !showEnd;
  const currentVideo = shorts[current] as ShortVideo;

  if (!showEnd && !currentVideo) {
    return null;
  }

  return (
    <div
      className="flex h-[calc(100vh-3.5rem)] w-full items-center justify-center overflow-hidden bg-background"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      <div className="flex items-end gap-3">

        {/* ── Video column ── */}
        <div className="flex flex-col items-center gap-2">

          {/* ChevronUp — centered above video, outside */}
          <div className="flex w-full justify-center">
            <button
              onClick={goBack}
              disabled={isNavUpDisabled}
              aria-label="Video trước"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-surface-hover disabled:opacity-30"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
          </div>

          {/* Video card — Volume & More are embedded inside */}
          <div
            className="relative overflow-hidden rounded-xl shadow-2xl"
            style={{ width: "340px", height: "604px" }}
          >
            {showEnd ? (
              <EndScreen onRestart={() => { setCurrent(0); setShowEnd(false); }} />
            ) : (
              <VideoSlide
                key={currentVideo.slug}
                video={currentVideo}
                active={true}
                volume={preference.volume}
                muted={preference.muted}
                lastVolume={preference.lastVolume}
                // 5. Sử dụng 2 handler mới với Ref thay cho inline function
                onVolumeChange={handleVolumeChange}
                onToggleMute={handleToggleMute}
                onDescription={() => setShowDesc((v) => !v)}
              />
            )}

            {/* Loading indicator */}
            {loading && (
              <div className="pointer-events-none absolute bottom-1 left-1/2 z-20 -translate-x-1/2">
                <div className="h-1 w-16 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-1/2 animate-[slide_1s_ease-in-out_infinite] rounded-full bg-white" />
                </div>
              </div>
            )}
          </div>

          {/* ChevronDown — centered below video, outside */}
          <div className="flex w-full justify-center">
            <button
              onClick={goNext}
              aria-label="Video tiếp theo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-surface-hover"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* ── Right action column ── */}
        {!showEnd && (
          <div className="flex flex-col items-center gap-5 pb-10">
            {/* Like */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() =>
                  setLikes((l) => ({ ...l, [currentVideo.slug]: !l[currentVideo.slug] }))
                }
                aria-label={likes[currentVideo.slug] ? "Bỏ thích" : "Thích"}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition active:scale-90 ${
                  likes[currentVideo.slug]
                    ? "bg-primary/15 text-primary"
                    : "bg-surface-hover text-foreground hover:bg-primary/10 hover:text-primary"
                }`}
              >
                <ThumbsUp
                  className={`h-6 w-6 ${likes[currentVideo.slug] ? "fill-primary" : ""}`}
                />
              </button>
              <span className="text-xs font-semibold text-foreground">
                {fmtViews((currentVideo.views ?? 0) + (likes[currentVideo.slug] ? 1 : 0))}
              </span>
            </div>

            {/* Comment */}
            <div className="flex flex-col items-center gap-1">
              <button
                aria-label="Bình luận"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-hover text-foreground transition hover:bg-primary/10 hover:text-primary"
              >
                <MessageCircle className="h-6 w-6" />
              </button>
              <span className="text-xs font-semibold text-foreground">0</span>
            </div>

            {/* Share */}
            <div className="flex flex-col items-center gap-1">
              <button
                aria-label="Chia sẻ"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-hover text-foreground transition hover:bg-primary/10 hover:text-primary"
              >
                <Share2 className="h-6 w-6" />
              </button>
              <span className="text-xs font-semibold text-foreground">Chia sẻ</span>
            </div>

            {/* Channel avatar */}
            <div className="mt-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-2 ring-border">
                S
              </div>
            </div>
          </div>
        )}

        {/* ── Description panel — right side, same height as video ── */}
        {showDesc && !showEnd && (
          <div style={{ height: "604px" }}>
            <DescriptionPanel
              video={shorts[current]}
              onClose={() => setShowDesc(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}