import Reveal from "@/components/common/Reveal";
import type { AboutAward } from "@/lib/site-content";
import { cn } from "@/lib/utils";

const LEGEND =
  "font-logo-sub text-[0.6875rem] leading-none tracking-[0.14em] text-ink/45 uppercase md:text-xs";

/**
 * One award: its own badge shown whole or, without one, a quiet seal drawn from the words, so
 * every award sits in the row at the same size. Its title reads underneath.
 */
function Award({ award }: { award: AboutAward }) {
  const face = award.badge ? (
    // eslint-disable-next-line @next/next/no-img-element -- small badges, often SVG or PNG, shown as they are
    <img
      src={award.badge}
      alt=""
      loading="lazy"
      className="size-full object-contain"
    />
  ) : (
    <span className="flex size-full flex-col items-center justify-center rounded-full border border-ink/25 p-[14%] text-center outline outline-1 -outline-offset-8 outline-ink/10">
      {award.from ? (
        <span className="font-logo-sub text-[0.5625rem] leading-snug tracking-[0.2em] text-ink/55 uppercase">
          {award.from}
        </span>
      ) : null}
      <span className="mt-2 font-display text-base leading-tight italic md:text-lg">
        {award.title}
      </span>
    </span>
  );
  const body = (
    <>
      <span className="mx-auto block aspect-square w-[78%] md:w-[76%]">
        {face}
      </span>
      <span className="mt-4 block font-display text-sm leading-snug text-balance text-ink/70 md:mt-6 md:text-lg">
        {award.title}
      </span>
    </>
  );
  return award.href ? (
    <a
      href={award.href}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-opacity duration-500 hover:opacity-70"
    >
      {body}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <div>{body}</div>
  );
}

/** The awards as a row of badges, each with its title underneath. */
export default function Honours({
  awards,
  className,
}: {
  awards: AboutAward[];
  className?: string;
}) {
  if (awards.length === 0) return null;
  return (
    <section
      aria-label="Awards"
      className={cn("border-t border-ink/15 py-20 md:py-[14svh]", className)}
    >
      <Reveal>
        <h2 className={cn(LEGEND, "text-center")}>Honours</h2>
      </Reveal>
      <ul className="mx-auto mt-12 flex max-w-6xl flex-wrap justify-center gap-x-[5vw] gap-y-12 text-center md:mt-16 md:gap-x-[5vw]">
        {awards.map((award, index) => (
          <li
            key={`${award.from}-${award.title}`}
            className="w-[34vw] md:w-[min(16vw,14rem)]"
          >
            <Reveal delay={index * 110}>
              <Award award={award} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
