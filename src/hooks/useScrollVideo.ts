"use client";

import { useEffect, useState, type RefObject } from "react";

interface UseScrollVideoOptions {
  src: string | null;
  progress: number;
  enabled: boolean;
}

/**
 * Synchronizes an HTML5 <video> element's `currentTime` with normalized
 * scroll progress (0 -> 1). Forward scrolling advances playback; reverse
 * scrolling scrubs backward. Never autoplays while idle.
 */
export function useScrollVideo(
  videoRef: RefObject<HTMLVideoElement | null>,
  { src, progress, enabled }: UseScrollVideoOptions
) {
  const [isReady, setIsReady] = useState(false);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!src || !video) {
      setIsReady(false);
      setDuration(0);
      return;
    }

    const onLoaded = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
        setIsReady(true);
        video.pause();
        video.currentTime = 0;
      }
    };

    if (video.readyState >= 1) onLoaded();
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("canplay", onLoaded);
    return () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("canplay", onLoaded);
    };
  }, [src, videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !isReady || !video || duration <= 0) return;

    const clamped = Math.max(0, Math.min(1, progress));
    const targetTime = clamped * Math.max(0, duration - 0.04);

    if (Math.abs(video.currentTime - targetTime) > 0.015) {
      try {
        video.currentTime = targetTime;
      } catch {
        // Ignore transient seek errors while media buffers
      }
    }
  }, [enabled, isReady, progress, duration, videoRef]);

  return { isReady, duration };
}
