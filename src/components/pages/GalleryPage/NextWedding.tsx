"use client";

import Image from "next/image";
import Link from "next/link";
import { galleryColorVars } from "@/lib/gallery-color";
import { useEffect, useRef } from "react";
import { galleryHref, type Gallery } from "@/lib/constants";
import { useLenis } from "@/lib/lenis";

const HEADING = "Next Wedding";
const HEADING_CLASS =
  "font-logo text-[12vw] leading-[0.9] font-bold tracking-[-0.03em] whitespace-nowrap uppercase md:text-[5vw]";

/** Resting tilt of the hover photo, in degrees. */
const BASE_TILT = -5;
/** How quickly the hover photo catches up with the cursor (0–1 per frame). */
const FOLLOW_EASE = 0.12;

/**
 * Closing panel of a gallery, half the screen like the opening names panel. The heading fills
 * from grey to black: with the scroll on desktop, where the next couple's cover also trails the
 * cursor; in one go on phones, so nothing is redrawn while a finger is moving the page.
 */
export default function NextWedding({
  gallery,
  isDesktop,
}: {
  gallery: Gallery;
  isDesktop: boolean;
}) {
  const panelRef = useRef<HTMLAnchorElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [firstName, secondName] = gallery.title.split(" & ");

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (!isDesktop) {
      const observer = new IntersectionObserver(
        ([entry]) =>
          panel.style.setProperty(
            "--next-progress",
            entry.isIntersecting ? "1" : "0",
          ),
        { threshold: 0.5 },
      );
      observer.observe(panel);
      return () => observer.disconnect();
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = panel.getBoundingClientRect();
      const entered = (window.innerWidth - rect.left) / rect.width;
      panel.style.setProperty(
        "--next-progress",
        String(Math.min(Math.max(entered, 0), 1)),
      );
    };
    // Waits a frame so the gallery has moved its track before the panel is measured.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    const unsubscribe = lenis?.on("scroll", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe?.();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [lenis, isDesktop]);

  useEffect(() => {
    const panel = panelRef.current;
    const follower = followerRef.current;
    if (!panel || !follower) return;

    const target = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };
    let frame = 0;
    let hovering = false;
    let stopTimer = 0;

    const pointFrom = (event: PointerEvent) => {
      const rect = panel.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
    };

    const tick = () => {
      position.x += (target.x - position.x) * FOLLOW_EASE;
      position.y += (target.y - position.y) * FOLLOW_EASE;
      // Leans into the direction of travel, then settles back to its resting tilt.
      const lean = Math.min(Math.max((target.x - position.x) * 0.06, -10), 10);
      follower.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%) rotate(${BASE_TILT + lean}deg)`;
      frame = requestAnimationFrame(tick);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointFrom(event);
      position.x = target.x;
      position.y = target.y;
      hovering = true;
      window.clearTimeout(stopTimer);
      follower.dataset.active = "";
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      if (hovering) pointFrom(event);
    };
    const onLeave = () => {
      hovering = false;
      delete follower.dataset.active;
      // Keeps easing while the photo fades out, then stops the loop.
      stopTimer = window.setTimeout(() => {
        cancelAnimationFrame(frame);
        frame = 0;
      }, 700);
    };

    panel.addEventListener("pointerenter", onEnter);
    panel.addEventListener("pointermove", onMove);
    panel.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(stopTimer);
      panel.removeEventListener("pointerenter", onEnter);
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <Link
      ref={panelRef}
      href={galleryHref(gallery.slug)}
      data-gallery-snap
      data-gallery-end
      aria-label={`Next wedding: ${gallery.title}`}
      // Own ground, in the next couple's colour: a lead into their gallery, and something for
      // the inverting text below to invert against inside the gallery's moving track.
      style={galleryColorVars(gallery.background)}
      className="relative flex h-lvh w-full shrink-0 flex-col items-center justify-center overflow-hidden bg-(--gallery-bg) px-8 text-center md:h-full md:w-[50vw]"
    >
      {/*
       * Heading and names sit above the hover photo and invert where they cross it, like MENU
       * and CONTACT: drawn white in difference mode, they read black on the white panel. Phones
       * have no hover photo, so they use the plain text colour, which is lighter to scroll.
       */}
      <span className="pointer-events-none relative z-10 flex flex-col items-center text-(--gallery-ink) md:text-paper md:mix-blend-difference">
        <span aria-hidden="true" className="relative inline-block">
          <span className={`${HEADING_CLASS} block opacity-15`}>{HEADING}</span>
          <span
            className={`${HEADING_CLASS} absolute inset-0 block transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(0.33,1,0.68,1)] md:transition-none`}
            style={{
              clipPath:
                "inset(0 calc((1 - var(--next-progress, 0)) * 100%) 0 0)",
            }}
          >
            {HEADING}
          </span>
          <span className="mt-3 block h-px w-full bg-current/15 md:mt-4">
            <span
              className="block h-full origin-left bg-current transition-[scale] duration-[1100ms] ease-[cubic-bezier(0.33,1,0.68,1)] md:transition-none"
              style={{ scale: "var(--next-progress, 0) 1" }}
            />
          </span>
        </span>

        <span
          aria-hidden="true"
          className="mt-8 font-display text-3xl leading-none md:mt-10 md:text-4xl lg:text-5xl"
        >
          {firstName}
          {secondName && (
            <>
              <span className="mx-2 text-xl md:text-2xl">&amp;</span>
              <em className="italic">{secondName}</em>
            </>
          )}
        </span>
      </span>

      {/* Phones have no cursor to follow, so the cover simply sits under the names. */}
      <span className="relative mt-12 block aspect-[3/4] w-[52vw] -rotate-3 md:hidden">
        <Image
          src={gallery.cover}
          alt=""
          fill
          quality={90}
          sizes="52vw"
          // Ready before it's reached, so it never pops in during the last swipe.
          loading="eager"
          fetchPriority="low"
          className="object-cover"
        />
      </span>

      <div
        ref={followerRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-0 hidden aspect-[3/4] w-[16vw] opacity-0 transition-opacity duration-500 data-active:opacity-100 md:block"
      >
        <div className="absolute inset-0 scale-90 transition-[scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] in-data-active:scale-100">
          <Image
            src={gallery.cover}
            alt=""
            fill
            quality={90}
            sizes="16vw"
            className="object-cover shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/0.35)]"
          />
        </div>
      </div>
    </Link>
  );
}
