import Link from "next/link";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { ROUTES } from "@/lib/constants";
import type { LegalContent } from "@/lib/site-content";

const LEGEND =
  "font-logo-sub text-[0.6875rem] leading-none tracking-[0.14em] text-ink/45 uppercase md:text-xs";

/** How the rich text written in Sanity is set: the same serif paragraphs and links as before. */
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc space-y-2 pl-5">{children}</ul>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href = (value as { href?: string } | undefined)?.href ?? "#";
      const external = /^https?:/.test(href);
      return (
        <a
          href={href}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="underline underline-offset-2 transition-colors hover:text-ink"
        >
          {children}
        </a>
      );
    },
  },
};

/** "2026-10-12" → "12 October 2026". */
function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}

/**
 * A legal page written in Sanity (Privacy policy, Terms & conditions), set like the rest of the
 * site: the title with its last word in italics, then numbered sections.
 */
export default function LegalView({
  title,
  content,
}: {
  title: string;
  content: LegalContent;
}) {
  const words = title.split(" ");
  const last = words.pop();

  return (
    <article className="px-3 pt-32 pr-10 pb-24 md:px-[5vw] md:pt-40 md:pr-24 md:pb-32">
      <header className="max-w-4xl">
        <p className={LEGEND}>Legal</p>
        <h1 className="mt-6 font-display text-[3.5rem] leading-[0.95] md:text-[min(7vw,13svh)]">
          {words.join(" ")} <span className="italic">{last}</span>
        </h1>
        {content.intro && (
          <p className="mt-8 max-w-xl font-display text-xl leading-snug text-ink/75 md:text-2xl">
            {content.intro}
          </p>
        )}
        {content.lastUpdated && (
          <p className={`${LEGEND} mt-8`}>
            Last updated {formatDate(content.lastUpdated)}
          </p>
        )}
      </header>

      <ol className="mt-16 md:mt-24">
        {content.sections.map(({ title: heading, body }, index) => (
          <li
            key={`${index}-${heading}`}
            className="grid gap-4 border-t border-ink/15 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-12"
          >
            <h2 className="flex items-baseline gap-4 font-logo text-lg leading-none font-bold tracking-[-0.01em] uppercase md:text-xl">
              <span className="font-logo-sub text-[0.6875rem] tracking-[0.14em] text-ink/40 md:text-xs">
                {String(index + 1).padStart(2, "0")}
              </span>
              {heading}
            </h2>
            <div className="max-w-2xl space-y-4 font-display text-lg leading-relaxed text-ink/75 md:text-xl">
              <PortableText value={body} components={components} />
            </div>
          </li>
        ))}
      </ol>

      <div className="border-t border-ink/15 pt-10 md:pt-14">
        <Link
          href={ROUTES.CONTACT}
          className="font-logo text-sm font-bold tracking-[0.04em] uppercase underline-offset-4 hover:underline"
        >
          Start your inquiry &rarr;
        </Link>
      </div>
    </article>
  );
}
