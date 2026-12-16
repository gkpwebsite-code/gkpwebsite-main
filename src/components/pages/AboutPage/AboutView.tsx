"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Reveal from "@/components/common/Reveal";
import type { AboutPhotos } from "@/lib/about";
import type { AboutText } from "@/lib/site-content";
import { ROUTES } from "@/lib/constants";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";
import AboutHero from "./AboutHero";
import ExpandingImage, { type ReelFrame } from "./ExpandingImage";
import Honours from "./Honours";
import LitStatement from "./LitStatement";
import { useScrollProgress } from "./useScrollProgress";

const LEGEND =
  "font-logo-sub text-[0.6875rem] leading-none tracking-[0.14em] text-ink/45 uppercase md:text-xs";
const EASE_OUT = "ease-[cubic-bezier(0.16,1,0.3,1)]";
/** Clears the fixed MENU and CONTACT labels on the right. */
const GUTTER = "px-3 pr-12 md:px-[5vw] md:pr-28";
/** For centred text on phones: an even margin both sides, so it sits truly in the middle. */
const CENTRED = "pl-12 text-center md:pl-[5vw]";

/** When no full-screen photos are chosen in Sanity: this many random couples. */
const RANDOM_REEL_SIZE = 4;

function shuffle<T>(list: readonly T[]): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** Four different couples, one random landscape photo from each. */
function pickRandomReel(couples: AboutPhotos["couples"], random: boolean) {
  const chosen = random ? shuffle(couples) : couples;
  return chosen
    .slice(0, RANDOM_REEL_SIZE)
    .map((photos) =>
      random ? photos[Math.floor(Math.random() * photos.length)] : photos[0],
    );
}

/**
 * Gautam's signature, writing itself in left to right as it arrives, at a pen's pace. The clip
 * reaches past the word on every side, so the script's swashes are never cut.
 */
function Signature({ name }: { name: string }) {
  const [ref, visible] = useReveal<HTMLParagraphElement>(0.6);
  return (
    <p
      ref={ref}
      aria-label={name}
      className="mt-10 px-[0.3em] font-script text-5xl text-ink/80 md:px-0 md:text-6xl"
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block transition-[clip-path] delay-200 duration-[2200ms] ease-[cubic-bezier(0.45,0.05,0.35,1)] motion-reduce:transition-none",
          visible
            ? "[clip-path:inset(-0.5em_-0.5em_-0.5em_-0.5em)]"
            : "[clip-path:inset(-0.5em_100%_-0.5em_-0.5em)]",
        )}
      >
        {name}
      </span>
    </p>
  );
}

/** Gautam's portrait: wipes up into view, then drifts gently against the scroll. */
function Portrait({ src }: { src: string }) {
  const [ref, visible] = useReveal<HTMLDivElement>(0.2);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((progress: number) => {
    if (imageRef.current)
      imageRef.current.style.translate = `0 ${(progress - 0.5) * -8}%`;
  }, []);
  useScrollProgress(frameRef, onProgress);

  return (
    <div
      ref={ref}
      className="md:sticky md:top-0 md:flex md:h-svh md:items-center"
    >
      <div
        ref={frameRef}
        className={cn(
          "relative aspect-[4/5] w-full overflow-hidden bg-mist transition-[clip-path] duration-[1600ms] md:max-h-[82svh]",
          "ease-[cubic-bezier(0.76,0,0.24,1)]",
          visible ? "[clip-path:inset(0)]" : "[clip-path:inset(100%_0_0_0)]",
        )}
      >
        <div ref={imageRef} className="absolute inset-x-0 -inset-y-[6%]">
          <Image
            src={src}
            alt="Gautam Khullar"
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className={cn(
              "object-cover grayscale transition-[scale] duration-[2600ms]",
              EASE_OUT,
              visible ? "scale-100" : "scale-[1.15]",
            )}
          />
        </div>
      </div>
    </div>
  );
}

export default function AboutView({
  photos,
  text,
}: {
  photos: AboutPhotos;
  text: AboutText;
}) {
  // Photos chosen in Sanity show as set, in order. Without them: a stable pick for the server
  // render, then a fresh random four from four different couples once the browser takes over
  // (well before anyone scrolls down to them).
  const [reel, setReel] = useState<ReelFrame[]>(() =>
    photos.reelChosen ? photos.reel : pickRandomReel(photos.couples, false),
  );
  useEffect(() => {
    if (photos.reelChosen) return;
    const id = window.setTimeout(
      () => setReel(pickRandomReel(photos.couples, true)),
      0,
    );
    return () => window.clearTimeout(id);
  }, [photos.couples, photos.reelChosen]);

  return (
    <article className="bg-canvas text-ink">
      <AboutHero frames={photos.hero} shuffled={!photos.heroChosen} />

      {/* The idea behind the studio, lit word by word as it passes. */}
      <section
        className={cn(
          GUTTER,
          CENTRED,
          "pt-20 pb-12 md:pt-28 md:pb-16 md:pl-28",
        )}
      >
        <Reveal>
          <p className={LEGEND}>Gautam Khullar Photography</p>
        </Reveal>
        <LitStatement
          className="mx-auto mt-8 max-w-[22ch] text-[9vw] leading-[1.12] tracking-[-0.01em] text-balance md:mt-10 md:max-w-[26ch] md:text-[4.2vw]"
          text={text.introStatement}
        />
      </section>

      {/* Gautam: portrait held on the left while his story scrolls beside it. */}
      <section
        className={cn(
          GUTTER,
          // Phones: an even 40px each side (clear of MENU / CONTACT), so the portrait sits centred.
          "grid gap-10 px-10 pt-4 md:grid-cols-[0.9fr_1fr] md:gap-[6vw] md:px-[5vw] md:pt-0 md:pr-28",
        )}
      >
        <Portrait src={text.portrait} />
        {/* One column, one left edge on desktop: name, a hairline, the story, then his signature. */}
        <div className="mx-auto w-full max-w-xl px-2 text-center md:mx-0 md:flex md:flex-col md:justify-center md:px-0 md:py-[12svh] md:text-left">
          <Reveal>
            <p className={LEGEND}>{text.founderLabel}</p>
            <h2 className="mt-5 font-display text-6xl leading-[0.95] md:text-8xl">
              Gautam
              <br />
              <span className="italic">Khullar</span>
            </h2>
            <span
              aria-hidden="true"
              className="mx-auto mt-8 block h-px w-14 bg-ink/30 md:mx-0 md:mt-10"
            />
          </Reveal>
          <div className="mt-8 space-y-6 md:mt-10">
            {text.bio.map((paragraph, index) => (
              <Reveal key={index} delay={index * 80}>
                <p
                  className={cn(
                    "font-display text-xl leading-relaxed md:text-2xl md:leading-relaxed",
                    index === 0 ? "text-ink/90" : "text-ink/70",
                  )}
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
          <Signature name="Gautam" />
        </div>
      </section>

      {/* The approach, lit word by word as it passes. */}
      <section
        className={cn(GUTTER, CENTRED, "py-20 md:py-[14svh] md:text-left")}
      >
        <p className={cn(LEGEND, "mb-8 md:mb-10")}>Our approach</p>
        <LitStatement
          className="mx-auto md:mx-0"
          text={text.approachStatement}
        />
      </section>

      {reel.length > 0 && <ExpandingImage frames={reel} />}

      {/* Honours: the awards as badges. */}
      <Honours awards={text.awards} className={cn(GUTTER, "pl-12 md:pl-28")} />

      {/* Closing line and the way in. */}
      <section
        className={cn(
          GUTTER,
          "border-t border-ink/15 pt-16 pb-20 md:pt-24 md:pb-28",
        )}
      >
        <h2 className="font-display text-[15vw] leading-[0.9] tracking-[-0.02em] md:text-[9vw]">
          {text.closingLines.map((line, index, lines) => (
            <Reveal key={line} delay={index * 140}>
              <span
                className={cn(
                  "block",
                  index === 1 && "md:pl-[12vw]",
                  index >= 2 && "md:pl-[24vw]",
                  index > 0 && index === lines.length - 1 && "italic",
                )}
              >
                {line}
              </span>
            </Reveal>
          ))}
        </h2>
        <Reveal
          delay={450}
          className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6 md:mt-16"
        >
          <Link
            href={ROUTES.CONTACT}
            className="group flex items-center gap-4 border-b border-ink pb-2 font-logo text-2xl leading-none font-bold tracking-[-0.02em] uppercase md:text-4xl"
          >
            Begin with hello
            <span className="transition-transform duration-500 group-hover:translate-x-2">
              &rarr;
            </span>
          </Link>
          <Link
            href={ROUTES.PORTFOLIO}
            className="font-logo-sub text-xs tracking-[0.14em] text-ink/55 uppercase transition-colors hover:text-ink"
          >
            View the portfolio
          </Link>
        </Reveal>
      </section>
    </article>
  );
}
