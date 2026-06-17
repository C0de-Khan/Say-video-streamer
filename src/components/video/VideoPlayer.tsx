"use client";

import { useEffect, useRef } from "react";
import videojs from "video.js";
import type Player from "video.js/dist/types/player";
import "video.js/dist/video-js.css";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  type?: "short" | "long";
  autoPlay?: boolean;
  loop?: boolean;
}

export default function VideoPlayer({
  src,
  poster,
  type = "long",
  autoPlay = false,
  loop = false,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const isShort = type === "short";

  useEffect(() => {
    // Only initialize once
    if (playerRef.current) return;

    const videoEl = document.createElement("video-js");
    videoEl.classList.add("vjs-big-play-centered");
    videoRef.current?.appendChild(videoEl);

    const player = videojs(videoEl, {
      controls: true,
      autoplay: autoPlay,
      loop: loop,
      preload: "auto",
      fluid: !isShort,           // fluid fills container width for 16:9
      fill: isShort,             // fill fills the container height for 9:16
      poster: poster,
      sources: [{ src, type: "video/mp4" }],
      playbackRates: isShort ? [] : [0.5, 1, 1.25, 1.5, 2],
      controlBar: {
        pictureInPictureToggle: !isShort,
        fullscreenToggle: true,
      },
    });

    playerRef.current = player;

    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update src if it changes
  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.src([{ src, type: "video/mp4" }]);
      if (poster) playerRef.current.poster(poster);
    }
  }, [src, poster]);

  return (
    <div
      data-vjs-player
      ref={videoRef}
      className={
        isShort
          ? "h-full w-full [&_.video-js]:h-full [&_.video-js]:w-full [&_.video-js]:rounded-2xl [&_.video-js]:overflow-hidden"
          : "w-full overflow-hidden rounded-xl [&_.video-js]:w-full"
      }
    />
  );
}
