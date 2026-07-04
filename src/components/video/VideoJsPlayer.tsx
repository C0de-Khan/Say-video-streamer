// @ts-nocheck

"use client";

import { useEffect, useRef, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import {
  getAppliedPlayerVolume,
  loadPlayerPreference,
  savePlayerPreference,
  PlayerPreference,
  normalizePlayerPreference,
} from "@/lib/playerPreferences";

type VideoType = "short" | "long";

interface VideoJsPlayerProps {
  src: string;
  poster?: string;
  type?: VideoType;
  autoPlay?: boolean;
  loop?: boolean;
  controls?: boolean;
  muted?: boolean;
  viewerId?: string | null;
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
  viewerId,
  className = "",
  onReady,
}: VideoJsPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const onReadyRef = useRef(onReady);
  const isShort = type === "short";
  const storedPreference = loadPlayerPreference(viewerId);
  const preferenceRef = useRef<PlayerPreference>(
    normalizePlayerPreference({
      ...storedPreference,
      muted: storedPreference.muted || muted,
    })
  );

  useEffect(() => {
    const preference = loadPlayerPreference(viewerId);
    preferenceRef.current = normalizePlayerPreference({
      ...preference,
      muted: preference.muted || muted,
    });

    const currentPlayer = playerRef.current;
    if (currentPlayer) {
      const appliedVolume = getAppliedPlayerVolume(preferenceRef.current);
      if (typeof currentPlayer.volume === "function") {
        currentPlayer.volume(appliedVolume);
      }
      if (typeof currentPlayer.muted === "function") {
        currentPlayer.muted(preferenceRef.current.muted);
      }
    }
  }, [viewerId, muted]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (playerRef.current || !containerRef.current) return;

    const videoEl = document.createElement("video-js");
    videoEl.classList.add("vjs-big-play-centered");
    containerRef.current.appendChild(videoEl);

    const initialPreference = preferenceRef.current;

    const createdPlayer: any = videojs(videoEl, {
      controls,
      autoplay: autoPlay,
      loop,
      muted: initialPreference.muted,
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

    const appliedVolume = getAppliedPlayerVolume(initialPreference);
    if (typeof createdPlayer.volume === "function") {
      createdPlayer.volume(appliedVolume);
    }
    if (typeof createdPlayer.muted === "function") {
      createdPlayer.muted(initialPreference.muted);
    }

    playerRef.current = createdPlayer;

    const handleVolumeChange = () => {
      const currentVolume =
        typeof createdPlayer.volume === "function" ? createdPlayer.volume() : preferenceRef.current.volume;
      const currentMuted =
        typeof createdPlayer.muted === "function" ? createdPlayer.muted() : preferenceRef.current.muted;

      const nextPreference = normalizePlayerPreference({
        volume: currentVolume,
        muted: currentMuted || currentVolume === 0,
        lastVolume:
          currentVolume > 0
            ? currentVolume
            : preferenceRef.current.lastVolume,
      });

      preferenceRef.current = nextPreference;
      savePlayerPreference(viewerId, nextPreference);
    };

    createdPlayer.on?.("volumechange", handleVolumeChange);
    savePlayerPreference(viewerId, initialPreference);

    if (typeof createdPlayer.ready === "function") {
      createdPlayer.ready(() => {
        onReadyRef.current?.(createdPlayer);
      });
    } else {
      onReadyRef.current?.(createdPlayer);
    }

    return () => {
      const currentPlayer = playerRef.current;
      if (currentPlayer && !currentPlayer.isDisposed()) {
        currentPlayer.off?.("volumechange", handleVolumeChange);
        currentPlayer.dispose();
      }
      playerRef.current = null;
    };
  }, [autoPlay, controls, loop, poster, src, isShort, viewerId]);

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