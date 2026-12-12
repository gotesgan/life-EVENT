'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

type FrameCallbackVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (
    callback: (now: number, metadata: { mediaTime: number }) => void,
  ) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

/**
 * The hero's media layer: a still that always paints, with the clip composited
 * over it when the visitor's settings allow motion.
 *
 * The still is never removed — it is the poster while the clip buffers and the
 * fallback if the asset fails. Reduced motion is respected by not mounting the
 * video at all, because CSS can hide a video but cannot stop it decoding.
 *
 * `segmentEndSeconds` loops the clip at the cut that was edited to loop
 * seamlessly, using a frame callback where available and `requestAnimationFrame`
 * otherwise.
 */
export function HeroMedia({
  videoSrc,
  posterSrc,
  posterAlt = '',
  segmentEndSeconds = 0,
}: {
  videoSrc?: string;
  posterSrc: string;
  posterAlt?: string;
  segmentEndSeconds?: number;
}) {
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMotionAllowed(!query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const showVideo = Boolean(videoSrc) && motionAllowed && !failed;

  useEffect(() => {
    const video = videoRef.current as FrameCallbackVideo | null;
    if (!video || !showVideo || segmentEndSeconds <= 0) return;

    let cancelled = false;
    let frameHandle: number | null = null;
    let rafHandle: number | null = null;

    const requestFrame = video.requestVideoFrameCallback?.bind(video);
    const cancelFrame = video.cancelVideoFrameCallback?.bind(video);

    const restart = () => {
      try {
        video.currentTime = 0;
      } catch {
        // Seeking before metadata is a no-op, not a failure.
      }
      if (video.paused) void video.play().catch(() => undefined);
    };

    const segmentApplies = () => {
      const { duration } = video;
      return Number.isFinite(duration) && duration > segmentEndSeconds + 0.05;
    };

    const onFrame = () => {
      if (cancelled) return;
      if (segmentApplies() && video.currentTime >= segmentEndSeconds) restart();
      if (requestFrame) frameHandle = requestFrame(onFrame);
    };

    const tick = () => {
      if (cancelled) return;
      if (segmentApplies() && video.currentTime >= segmentEndSeconds) restart();
      rafHandle = window.requestAnimationFrame(tick);
    };

    if (requestFrame) frameHandle = requestFrame(onFrame);
    else rafHandle = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (frameHandle !== null) cancelFrame?.(frameHandle);
      if (rafHandle !== null) window.cancelAnimationFrame(rafHandle);
    };
  }, [showVideo, segmentEndSeconds]);

  return (
    <>
      <Image
        src={posterSrc}
        alt={posterAlt}
        fill
        priority
        sizes="(min-width: 1024px) 620px, 100vw"
        className="object-cover"
      />
      {showVideo ? (
        <video
          ref={videoRef}
          className="absolute inset-0 size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterSrc}
          aria-hidden
          tabIndex={-1}
          onError={() => setFailed(true)}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      ) : null}
    </>
  );
}
