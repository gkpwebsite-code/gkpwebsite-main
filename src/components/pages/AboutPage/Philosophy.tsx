"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";
import Reveal from "@/components/common/Reveal";
import type { AboutText } from "@/lib/site-content";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";
import { useScrollProgress } from "./useScrollProgress";

/** A black and white photograph: wipes up into view, then drifts gently against the scroll. */
function Plate({
  src,
  sizes,
  className,
}: {
  src: string;
  sizes: string;
  className?: string;
}) {
  const [ref, visible] = useReveal<HTMLDivElement>(0.15);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const onProgress = useCallback((progress: number) => {
    if (imageRef.current)
      imageRef.current.style.translate = `0 ${(progress - 0.5) * -8}%`;
  }, []);
  useScrollProgress(frameRef, onProgress);

  return (
    <div ref={ref} className={className}>
      <div
        ref={frameRef}
        className={cn(
          "relative aspect-[3/4] overflow-hidden bg-mist transition-[clip-path] duration-[1600ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
          visible ? "[clip-path:inset(0)]" : "[clip-path:inset(100%_0_0_0)]",
        )}
      >
        <div ref={imageRef} className="absolute inset-x-0 -inset-y-[6%]">
          <Image
            src={src}
            alt="A moment from one of our weddings"
            fill
            sizes={sizes}
            className="object-cover grayscale"
          />
        </div>
      </div>
    </div>
  );
}

/** The heading rises out of its own line, one line after the other. */
function Heading({ lines }: { lines: readonly string[] }) {
  const [ref, visible] = useReveal<HTMLHeadingElement>(0.3);
  return (
    <h2
      ref={ref}
      className="font-display text-[13vw] leading-[0.95] tracking-[-0.02em] text-white md:text-[8.2vw]"
    >
      {lines.map((line, index) => (
        <span
          key={index}
          className={cn(
            "-mx-[0.1em] -mb-[0.2em] block overflow-hidden px-[0.1em] pb-[0.2em]",
            index > 0 && "md:pl-[2.2em]",
          )}
        >
          <span
            className={cn(
              "block transition-[translate] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
              index > 0 && index === lines.length - 1 && "italic",
              visible ? "translate-y-0" : "translate-y-[120%]",
            )}
            style={{ transitionDelay: `${index * 120}ms` }}
          >
            {line}{" "}
          </span>
        </span>
      ))}
    </h2>
  );
}

/**
 * What the studio believes: a heading set across two black and white photographs, and the
 * thinking behind the work between them.
 */
export default function Philosophy({
  heading,
  paragraphs,
  photos,
}: {
  heading: AboutText["philosophyHeading"];
  paragraphs: AboutText["philosophy"];
  photos: AboutText["philosophyPhotos"];
}) {
  const [upper, lower] = photos;
  return (
    <section className="relative isolate bg-canvas px-12 pt-8 pb-4 md:pt-16 md:pr-28 md:pl-[5vw]">
      <div className="md:grid md:grid-cols-12 md:gap-x-[2.5vw]">
        {/* White on "difference" reads black on the page and flips over the photograph; the last line
            crosses the top of the first photo, where there is usually sky. */}
        <div className="pointer-events-none relative z-10 mix-blend-difference md:col-span-10 md:col-start-2 md:row-start-1">
          <Heading lines={heading} />
        </div>
        <Plate
          src={upper}
          sizes="(min-width: 768px) 32vw, 75vw"
          className="-mt-[13vw] ml-auto w-[82%] md:col-span-4 md:col-start-9 md:row-span-2 md:row-start-1 md:mt-[7.5vw] md:w-full"
        />
        <Plate
          src={lower}
          sizes="(min-width: 768px) 32vw, 60vw"
          className="mt-14 w-[72%] md:col-span-4 md:col-start-1 md:row-span-2 md:row-start-2 md:mt-[4vw] md:w-full"
        />
        <div className="mt-10 space-y-6 md:col-span-4 md:col-start-5 md:row-start-2 md:mt-[5vw]">
          {paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 100}>
              <p
                className={cn(
                  "font-display text-xl leading-relaxed md:text-[clamp(1.125rem,1.55vw,1.625rem)] md:leading-relaxed",
                  index === 0 ? "text-ink/90" : "text-ink/70",
                )}
              >
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
