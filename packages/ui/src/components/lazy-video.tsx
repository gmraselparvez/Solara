"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";

/** Chrome/Android "Data Saver" / "Lite mode"; not in the standard DOM types. */
type NetworkInformationLike = { saveData?: boolean };

function prefersNoAutoplay() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  return connection?.saveData === true;
}

/**
 * A muted, looping clip that costs nothing until it is near the screen:
 * no bytes are fetched before it scrolls within 200px of the viewport, and it
 * pauses when it leaves. With "reduce motion" or Data Saver on it does not
 * autoplay and only shows the poster until the visitor presses Play.
 * A visible Pause/Play button lets anyone stop the motion (WCAG 2.2.2).
 * Video sells the kitchen; a still photo still carries the first screen,
 * because autoplay video in the hero hurts mobile load and conversion.
 */
export function LazyVideo({
  src,
  poster,
  label,
  className,
  autoplay = true,
  centerPlay = false,
}: {
  src: string;
  poster?: string;
  label?: string;
  className?: string;
  /** false: show the poster until the visitor presses Play (film presentation). */
  autoplay?: boolean;
  /** Large play button in the middle while paused (film presentation); small corner button while playing. */
  centerPlay?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Set when the visitor pauses or the device asks for no autoplay; scrolling back never restarts it. */
  const heldRef = useRef(false);
  /** Set when the visitor presses Play before the source has loaded. */
  const [playRequested, setPlayRequested] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (prefersNoAutoplay()) {
      heldRef.current = true;
      return;
    }
    // Film presentation: wait for Play, but still pause when scrolled away.
    if (!autoplay) heldRef.current = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (!heldRef.current) setActive(true);
        } else {
          setInView(false);
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [autoplay]);

  // Play only once the source is attached (src is set on the render after `active`).
  useEffect(() => {
    if (!active) return;
    if (playRequested || (inView && !heldRef.current)) void ref.current?.play().catch(() => {});
  }, [active, inView, playRequested]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (playing) {
      heldRef.current = true;
      setPlayRequested(false);
      video.pause();
    } else {
      heldRef.current = false;
      if (active) void video.play().catch(() => {});
      else {
        setActive(true);
        setPlayRequested(true);
      }
    }
  };

  return (
    <div className="relative h-full w-full">
      <video
        ref={ref}
        className={cn("h-full w-full object-cover", className)}
        src={active ? src : undefined}
        poster={poster}
        aria-label={label || undefined}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {centerPlay && !playing ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={label ? `Play video: ${label}` : "Play video"}
          className="group absolute inset-0 flex cursor-pointer items-center justify-center outline-none"
        >
          <span className="inline-flex size-20 items-center justify-center rounded-full bg-cream text-brand shadow-raised transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-cream group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-brand motion-reduce:transition-none md:size-24">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="translate-x-0.5">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
            </svg>
          </span>
        </button>
      ) : null}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        hidden={centerPlay && !playing}
        className="absolute right-3 bottom-3 inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-brand shadow-card backdrop-blur-sm transition-colors hover:bg-white outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />}
        </svg>
      </button>
    </div>
  );
}
