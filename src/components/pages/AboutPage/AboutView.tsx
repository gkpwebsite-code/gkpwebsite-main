"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Reveal from "@/components/common/Reveal";
import type { AboutPhotos } from "@/lib/about";
import type { AboutText } from "@/lib/site-content";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import AboutHero from "./AboutHero";
import ExpandingImage, { type ReelFrame } from "./ExpandingImage";
import PressLogos from "@/components/common/PressLogos";
import Honours from "./Honours";
import LitStatement from "./LitStatement";
import Philosophy from "./Philosophy";

const LEGEND =
  "font-logo-sub text-[0.6875rem] leading-none tracking-[0.14em] text-ink/45 uppercase md:text-xs";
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

      <Philosophy
        heading={text.philosophyHeading}
        paragraphs={text.philosophy}
        photos={text.philosophyPhotos}
      />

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

      {/* Where the work has appeared. */}
      <PressLogos className="border-t border-ink/15" />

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
