"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GallerySong as Song } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Loudness the song settles at; below full so it sits under the photographs. */
const VOLUME = 0.7;
const FADE_IN_MS = 1200;
const FADE_OUT_MS = 500;

type Status = "paused" | "loading" | "playing";

/**
 * Plays a couple's song. Nothing downloads until the visitor presses play; it fades in and out,
 * loops, waits while the tab is hidden, and stops on leaving the gallery. (iPhones ignore volume
 * changes made by a page, so there it simply starts and stops.)
 */
function useSong(src: string | undefined) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef(0);
  /** What the visitor last asked for; a slow song may only be ready after they changed their mind. */
  const wantedRef = useRef(false);
  /** Told how far the song has got, 0 to 1, without redrawing the gallery each time. */
  const listenersRef = useRef(new Set<(progress: number) => void>());
  const onProgress = useCallback((listener: (progress: number) => void) => {
    const listeners = listenersRef.current;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  const [status, setStatus] = useState<Status>("paused");

  const fade = useCallback((to: number, ms: number, then?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearInterval(fadeRef.current);
    const from = audio.volume;
    const started = performance.now();
    // A timer rather than animation frames, so it still finishes once the page has gone.
    fadeRef.current = window.setInterval(() => {
      const t = Math.min((performance.now() - started) / ms, 1);
      audio.volume = from + (to - from) * t;
      if (t < 1) return;
      window.clearInterval(fadeRef.current);
      then?.();
    }, 30);
  }, []);

  const play = useCallback(() => {
    if (!src) return;
    wantedRef.current = true;
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio(src);
      audio.loop = true;
      audio.volume = 0;
      audioRef.current = audio;
      const started = audio;
      started.addEventListener("timeupdate", () => {
        const { currentTime, duration } = started;
        if (!Number.isFinite(duration) || duration <= 0) return;
        listenersRef.current.forEach((tell) => tell(currentTime / duration));
      });
    }
    setStatus("loading");
    audio
      .play()
      .then(() => {
        if (!wantedRef.current) return;
        setStatus("playing");
        fade(VOLUME, FADE_IN_MS);
      })
      .catch(() => {
        // Pressing pause then play again quickly interrupts the first try; the second one counts.
        if (audio.paused) setStatus("paused");
      });
  }, [src, fade]);

  const pause = useCallback(() => {
    wantedRef.current = false;
    setStatus("paused");
    fade(0, FADE_OUT_MS, () => audioRef.current?.pause());
  }, [fade]);

  useEffect(() => {
    let waiting = false;
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden && !audio.paused) {
        waiting = true;
        audio.pause();
      } else if (!document.hidden && waiting) {
        waiting = false;
        audio.play().catch(() => setStatus("paused"));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      const audio = audioRef.current;
      if (audio) fade(0, FADE_OUT_MS, () => audio.pause());
      audioRef.current = null;
    };
  }, [fade]);

  /** Jumps to a point in the song, 0 to 1. */
  const seek = useCallback((progress: number) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration))
      audio.currentTime = progress * audio.duration;
  }, []);

  return {
    status,
    toggle: status === "paused" ? play : pause,
    onProgress,
    seek,
  };
}

function Icon({ playing, className }: { playing: boolean; className: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      {playing ? (
        <path d="M4 2h4v16H4zM12 2h4v16h-4z" />
      ) : (
        <path d="M4 1.5v17L18 10z" />
      )}
    </svg>
  );
}

type SongPlayer = ReturnType<typeof useSongPlayer>;

/** One player shared by both buttons; harmless when the couple has no song. */
export function useSongPlayer(song: Song | undefined) {
  const { status, toggle, onProgress, seek } = useSong(song?.src);
  const on = status !== "paused";
  const credit = [song?.title, song?.artist].filter(Boolean).join(", ");

  const press = (event: React.MouseEvent<HTMLButtonElement>) => {
    toggle();
    // After a mouse or finger press, hand the arrow keys back to the gallery.
    if (event.detail > 0) event.currentTarget.blur();
  };

  return {
    on,
    loading: status === "loading",
    title: song?.title,
    artist: song?.artist,
    onProgress,
    seek,
    label: `${on ? "Pause" : "Play"} song${credit ? `: ${credit}` : ""}`,
    press,
  };
}

/** Steps along the progress line: half a percent each. */
const LINE_STEPS = 200;

/**
 * A hairline showing how far the song has got. Drag it, or press anywhere along it, to move back
 * or forward; an invisible slider on top gives fingers and keyboards something to hold. It wakes
 * up once the song has been started.
 */
function SongProgress({ player }: { player: SongPlayer }) {
  const { onProgress, seek } = player;
  const lineRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const line = lineRef.current;
    const slider = sliderRef.current;
    if (!line || !slider) return;
    let last = 0;
    let dragging = false;

    const show = (progress: number, glide: boolean) => {
      line.style.setProperty("--song", String(progress));
      line.style.setProperty("--song-glide", glide ? "300ms" : "0ms");
      slider.setAttribute("aria-valuetext", `${Math.round(progress * 100)}%`);
      last = progress;
    };
    const stop = onProgress((progress) => {
      slider.disabled = false;
      line.dataset.ready = "";
      if (dragging) return;
      slider.value = String(progress * LINE_STEPS);
      // Glides between updates; jumps when the song starts over or is moved.
      show(progress, progress >= last && progress - last < 0.02);
    });
    // The line follows the finger; the song itself jumps once, on letting go.
    const onInput = () => {
      dragging = true;
      show(slider.valueAsNumber / LINE_STEPS, false);
    };
    const onChange = () => {
      dragging = false;
      seek(slider.valueAsNumber / LINE_STEPS);
    };
    // After a mouse or finger, hand the arrow keys back to the gallery.
    const onPointerUp = () => window.setTimeout(() => slider.blur(), 0);
    slider.addEventListener("input", onInput);
    slider.addEventListener("change", onChange);
    slider.addEventListener("pointerup", onPointerUp);
    return () => {
      stop();
      slider.removeEventListener("input", onInput);
      slider.removeEventListener("change", onChange);
      slider.removeEventListener("pointerup", onPointerUp);
    };
  }, [onProgress, seek]);

  return (
    <div ref={lineRef} className="group/line relative h-px bg-current/20">
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-current transition-[scale] duration-(--song-glide) ease-linear"
        style={{ scale: "var(--song, 0) 1" }}
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 size-1.5 -translate-1/2 rounded-full bg-current opacity-0 transition-[left,opacity] duration-(--song-glide) ease-linear group-focus-within/line:size-2.5 group-hover/line:size-2.5 group-data-ready/line:opacity-100"
        style={{ left: "calc(var(--song, 0) * 100%)" }}
      />
      <input
        ref={sliderRef}
        type="range"
        min={0}
        max={LINE_STEPS}
        step={1}
        defaultValue={0}
        disabled
        aria-label="Song position"
        className="absolute inset-x-0 top-1/2 m-0 h-7 w-full -translate-y-1/2 cursor-pointer touch-pan-y opacity-0 disabled:pointer-events-none"
      />
    </div>
  );
}

/** The song on the opening screen: play button, title, artist and the progress line. */
export function SongButton({
  player,
  onInView,
}: {
  player: SongPlayer;
  onInView: (inView: boolean) => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { on, loading, title, artist, label, press } = player;

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const observer = new IntersectionObserver(([entry]) =>
      onInView(entry.isIntersecting),
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, [onInView]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={press}
        aria-label={label}
        className="group/song flex cursor-pointer items-center gap-4 p-2 pb-4 text-left"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-current transition-opacity duration-300 group-hover/song:opacity-60">
          <Icon
            playing={on}
            className={cn(
              "size-3.5",
              !on && "translate-x-px",
              loading && "animate-pulse",
            )}
          />
        </span>
        <span className="flex max-w-[52vw] min-w-32 flex-col gap-1.5 md:max-w-[24vw]">
          <span className="font-logo text-sm leading-none font-bold tracking-[-0.01em] uppercase">
            {on ? "Pause song" : "Play song"}
          </span>
          {title && (
            <span className="font-display text-base leading-tight italic">
              {title}
            </span>
          )}
          {artist && (
            <span className="font-logo-sub text-[0.6875rem] leading-none opacity-70">
              {artist}
            </span>
          )}
        </span>
      </button>
      {/* Lines up with the text beside the round button. */}
      <div className="absolute right-2 bottom-1 left-[4.25rem]">
        <SongProgress player={player} />
      </div>
    </div>
  );
}

/**
 * A small play/pause mark below BACK, there once the names have scrolled away, so the music can
 * be stopped from anywhere in the gallery.
 */
export function SongEdgeButton({
  player,
  shown,
}: {
  player: SongPlayer;
  shown: boolean;
}) {
  const { on, loading, label, press } = player;
  return (
    <div
      inert={!shown}
      className={cn(
        "pointer-events-none fixed top-24 left-1 z-50 text-paper mix-blend-difference transition-opacity duration-500 md:top-32 md:left-3 lg:top-36",
        !shown && "opacity-0",
      )}
    >
      <button
        type="button"
        onClick={press}
        aria-label={label}
        className={cn(
          "grid size-10 cursor-pointer place-items-center transition-opacity duration-300 hover:opacity-60 lg:size-12",
          shown && "pointer-events-auto",
        )}
      >
        <Icon
          playing={on}
          className={cn("size-5 lg:size-7", loading && "animate-pulse")}
        />
      </button>
    </div>
  );
}
