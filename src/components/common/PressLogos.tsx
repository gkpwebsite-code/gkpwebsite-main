"use client";

import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import Reveal from "@/components/common/Reveal";
import type { PressMention } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

const LEGEND = "font-logo-sub leading-none tracking-[0.14em] uppercase";

/**
 * One logo, in black or, on the footer's oxblood, in white. Wide wordmarks and tall ones are given the same area rather than the same
 * height, so they look equally large side by side, whatever is uploaded.
 */
function Logo({
  mention,
  hidden = false,
  light = false,
}: {
  mention: PressMention;
  hidden?: boolean;
  light?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small logos, often SVG, shown as they are
    <img
      src={mention.logo}
      alt={hidden ? "" : mention.name}
      className={cn("block h-auto max-w-full brightness-0", light && "invert")}
      style={{
        width: `calc(var(--logo-size) * ${Math.sqrt(mention.ratio).toFixed(3)})`,
        aspectRatio: mention.ratio,
      }}
    />
  );
}

/** Five or six on a tablet: three to a line, as six across would be too small to read. */
const TABLET = "md:grid-cols-3 md:max-lg:gap-y-8 md:[--logo-size:3.25rem]";

/**
 * The row on desktop, by how many logos there are: up to six share one line, getting smaller as
 * they get closer; more than that wrap four to a line.
 */
const ROWS: Record<number, string> = {
  1: "md:grid-cols-1 md:[--logo-size:min(5.25vw,6rem)]",
  2: "md:grid-cols-2 md:[--logo-size:min(5.25vw,6rem)]",
  3: "md:grid-cols-3 md:[--logo-size:min(5.25vw,6rem)]",
  4: "md:grid-cols-4 md:[--logo-size:min(4.75vw,5.5rem)]",
  5: `${TABLET} lg:grid-cols-5 lg:[--logo-size:min(4.25vw,5rem)]`,
  6: `${TABLET} lg:grid-cols-6 lg:[--logo-size:min(3.75vw,4.5rem)]`,
};
const WRAPPED =
  "md:grid-cols-4 md:gap-y-12 md:[--logo-size:min(4.75vw,5.5rem)]";

/** The quiet row of logos shown while the site opens, above the counter. */
export function IntroPress() {
  const { press } = useSiteSettings();
  if (press.length === 0) return null;
  return (
    <div
      className={cn(
        "intro-press flex flex-col items-center gap-6 px-6 [--logo-size:min(2.5rem,10.5vw)] md:gap-8",
        press.length > 3 ? "md:[--logo-size:3rem]" : "md:[--logo-size:4rem]",
      )}
    >
      <span className={cn(LEGEND, "text-[0.6875rem] text-ink/45 md:text-sm")}>
        As featured in
      </span>
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-5 md:gap-x-16">
        {press.map((mention) => (
          <Logo key={mention.name} mention={mention} hidden />
        ))}
      </div>
    </div>
  );
}

/**
 * "As featured in": where the studio's work has appeared. Edited in Sanity. The logos stand in
 * equal columns with a hairline between them (rows on phones). `onFooter` gives it the footer's
 * colours, for pages where it sits right above it: the two then read as one.
 */
export default function PressLogos({
  onFooter = false,
  className,
}: {
  onFooter?: boolean;
  className?: string;
}) {
  const { press } = useSiteSettings();
  if (press.length === 0) return null;
  const few = press.length <= 3;
  return (
    <section
      aria-label="As featured in"
      className={cn(
        "px-6 md:px-[8vw]",
        onFooter
          ? // Tucked a pixel under the footer, so no pale line shows where the two meet.
            "-mb-px bg-footer-bg pt-16 text-footer-text md:pt-[12svh]"
          : "bg-canvas py-16 text-ink md:py-[13svh]",
        className,
      )}
    >
      <Reveal>
        <h2
          className={cn(
            "text-center",
            onFooter
              ? cn(LEGEND, "text-[0.6875rem] text-footer-text/50 md:text-sm")
              : "font-display text-[10vw] leading-none tracking-[-0.01em] md:text-[min(4.25vw,9svh)]",
          )}
        >
          {onFooter ? (
            "As featured in"
          ) : (
            <>
              As featured <em>in</em>
            </>
          )}
        </h2>
      </Reveal>
      {/* Phones: up to three stand in rows; more go two by two, an odd last one centred. */}
      <ul
        className={cn(
          "mt-6 grid md:mt-12",
          few
            ? "grid-cols-1 divide-y [--logo-size:3.25rem] md:divide-y-0"
            : "grid-cols-2 gap-x-6 gap-y-10 py-6 [--logo-size:2.75rem] md:gap-x-0 md:py-0",
          onFooter ? "divide-footer-text/15" : "divide-ink/15",
          ROWS[press.length] ?? WRAPPED,
        )}
      >
        {press.map((mention, index) => (
          <li
            key={mention.name}
            className={cn(
              "flex items-center justify-center md:px-4 md:py-[1.75vw]",
              few ? "py-7" : "max-md:last:odd:col-span-2",
              index % (ROWS[press.length] ? press.length : 4) > 0 &&
                (press.length === 5 || press.length === 6
                  ? "lg:border-l"
                  : "md:border-l"),
              onFooter ? "md:border-footer-text/15" : "md:border-ink/15",
            )}
          >
            <Reveal delay={index * 110}>
              {mention.href ? (
                <a
                  href={mention.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block transition-opacity duration-500 hover:opacity-60"
                >
                  <Logo mention={mention} light={onFooter} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Logo mention={mention} light={onFooter} />
              )}
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
