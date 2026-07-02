// @ts-nocheck

"use client";

import { useEffect, useRef, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";

type VideoType = "short" | "long";

interface VideoJsPlayerProps {
  src: string;
  poster?: string;
  type?: VideoType;
  autoPlay?: boolean;
  loop?: boolean;
  controls?: boolean;
  muted?: boolean;
  className?: string;
  onReady?: (player: any) => void;
}

export default function VideoJsPlayer({
  src,
  poster,
  type = "long",
  autoPlay = false,
  loop = false,
  controls = true,
  muted = false,
  className = "",
  onReady,
}: VideoJsPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const [player, setPlayer] = useState<any>(null);
  const isShort = type === "short";

  useEffect(() => {
    if (playerRef.current || !containerRef.current) return;

    const videoEl = document.createElement("video-js");
    videoEl.classList.add("vjs-big-play-centered");
    containerRef.current.appendChild(videoEl);

    const createdPlayer: any = videojs(videoEl, {
      controls,
      autoplay: autoPlay,
      loop,
      muted,
      preload: "auto",
      playsinline: true,
      fluid: false,
      fill: true,
      responsive: true,
      poster,
      sources: [{ src, type: "video/mp4" }],
      playbackRates: isShort ? [] : [0.5, 1, 1.25, 1.5, 2],
      controlBar: {
        volumePanel: {
          inline: false,
        },
        pictureInPictureToggle: !isShort,
        fullscreenToggle: true,
      },
    });

    if (!createdPlayer) return;

    playerRef.current = createdPlayer;
    setPlayer(createdPlayer);
    onReady?.(createdPlayer);

    return () => {
      const currentPlayer = playerRef.current;
      if (currentPlayer && !currentPlayer.isDisposed()) {
        currentPlayer.dispose();
      }
      playerRef.current = null;
      setPlayer(null);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    player.src([{ src, type: "video/mp4" }]);
    player.poster(poster ?? "");
    player.autoplay(autoPlay);
    player.loop(loop);
    player.muted(muted);
    player.controls(controls);
  }, [src, poster, autoPlay, loop, muted, controls]);

  return (
    <div
      data-vjs-player
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
    />
  );
}