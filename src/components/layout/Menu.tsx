"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import RollingWord from "@/components/common/RollingWord";
import { LEGAL_LINKS, ROUTES, SITE_NAME } from "@/lib/constants";
import { GK_MASK } from "@/lib/monogram";
import { cn } from "@/lib/utils";
import PalettePicker from "./PalettePicker";
import { useSiteSettings } from "./SiteSettingsProvider";

/** Panel unveils top-down; its contents rise in once it is mostly drawn. */
const PANEL_OPEN_MS = 900;
export const PANEL_CLOSE_MS = 700;
const ITEM_DELAY_MS = 380;
const ITEM_STAGGER_MS = 90;

/** The studio's clock, shown live beside its place. */
const STUDIO_TIME_ZONE = "Asia/Kolkata";

/** The pages, numbered like an index. CONTACT sits apart, top right. */
const PAGES = [
  { label: "Portfolio", href: ROUTES.HOME },
  { label: "About Us", href: ROUTES.ABOUT },
  { label: "Testimonials", href: ROUTES.TESTIMONIALS },
  { label: "FAQ", href: ROUTES.FAQ },
] as const;

/** Shared by CONTACT and the page links; phones are capped by TESTIMONIALS fitting the width. */
const BIG_TEXT =
  "font-logo text-[12.5vw] leading-[0.86] font-bold tracking-[-0.03em] uppercase md:text-[7.5vw] lg:text-[7vw]";

/** While any link is hovered, the others fade back and the hovered one turns the accent colour. */
const HOVER_FOCUS =
  "group-has-[[data-menu-link]:hover]/menu:text-menu-text/30 hover:text-menu-accent!";

/** Small labels and values of the bottom studio row, in the footer's bold type. */
const LABEL =
  "mb-2.5 block font-logo-sub text-[0.5625rem] leading-none tracking-[0.22em] text-menu-text/40 uppercase md:mb-3 md:text-[0.6875rem]";
const VALUE =
  "font-logo text-sm leading-snug font-bold tracking-[-0.01em] uppercase md:text-base lg:text-lg";
const UNDERLINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px]";

function riseClass(open: boolean) {
  return cn(
    "block transition-[translate,opacity] ease-[cubic-bezier(0.16,1,0.3,1)]",
    open
      ? "translate-y-0 opacity-100 duration-[1100ms]"
      : "translate-y-[110%] opacity-0 duration-300",
  );
}

function riseDelay(open: boolean, order: number) {
  return {
    transitionDelay: open
      ? `${ITEM_DELAY_MS + order * ITEM_STAGGER_MS}ms`
      : "0ms",
  };
}

/** Masks its content so it rises into view when the menu opens. */
function Rise({
  open,
  order,
  className,
  children,
}: {
  open: boolean;
  order: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <div className={riseClass(open)} style={riseDelay(open, order)}>
        {children}
      </div>
    </div>
  );
}

/* ----------------------------- Studio clock ----------------------------- */

const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: STUDIO_TIME_ZONE,
});

function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 15000);
  return () => window.clearInterval(id);
}

/** The studio's local time, e.g. "10:24 PM"; blank in the server render, then live. */
function StudioTime() {
  const time = useSyncExternalStore(
    subscribeClock,
    () => timeFormat.format(new Date()),
    () => "",
  );
  return <span suppressHydrationWarning>{time}</span>;
}

/* --------------------------------- Menu --------------------------------- */

export default function Menu({
  id,
  open,
  pathname,
  onClose,
}: {
  id: string;
  open: boolean;
  pathname: string;
  onClose: () => void;
}) {
  const tabIndex = open ? 0 : -1;
  const { email, socialLinks, basedIn, bookingLine } = useSiteSettings();
  // /portfolio is the same grid as home.
  const currentPage = pathname === ROUTES.PORTFOLIO ? ROUTES.HOME : pathname;

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-[55] overflow-hidden bg-menu-bg text-menu-text transition-[clip-path] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none",
        open
          ? "[clip-path:inset(0_0_0_0)]"
          : "pointer-events-none [clip-path:inset(0_0_100%_0)]",
      )}
      style={{
        transitionDuration: `${open ? PANEL_OPEN_MS : PANEL_CLOSE_MS}ms`,
      }}
    >
      {/* The GK monogram, huge and faint behind everything: the studio's mark, not a photograph. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 -right-[22vw] block aspect-[605/640] h-[62svh] -translate-y-1/2 bg-current text-menu-text transition-[opacity,scale] duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:-right-[6vw] md:h-[96svh]",
          GK_MASK,
          open
            ? "scale-100 opacity-[0.06] delay-300"
            : "scale-[1.08] opacity-0 delay-0",
        )}
      />

      <div className="group/menu relative flex h-full flex-col justify-between px-3 pt-36 pb-4 md:px-5 md:pt-40 md:pr-24 md:pb-8">
        {/* Top right: the way in, with when you're taking bookings. */}
        <div className="self-end pr-9 text-right md:pr-0">
          <Rise open={open} order={0} className="-my-[0.04em] py-[0.04em]">
            <Link
              href={ROUTES.CONTACT}
              tabIndex={tabIndex}
              onClick={onClose}
              aria-label="Contact"
              aria-current={pathname === ROUTES.CONTACT ? "page" : undefined}
              data-menu-link
              className={cn(
                "group block transition-colors duration-500",
                BIG_TEXT,
                HOVER_FOCUS,
              )}
            >
              <RollingWord text="Contact" />
            </Link>
          </Rise>
          {bookingLine && (
            <Rise open={open} order={1} className="mt-3 md:mt-5">
              <p className="font-logo-sub text-[0.625rem] leading-none tracking-[0.24em] text-menu-accent uppercase md:text-xs">
                {bookingLine}
              </p>
            </Rise>
          )}
        </div>

        <div>
          {/* The pages, bold and numbered; the one you're on stays, dimmed. */}
          <nav aria-label="Main">
            <ul className="flex flex-col gap-2 md:gap-0">
              {PAGES.map((page, index) => {
                const here = page.href === currentPage;
                return (
                  <li
                    key={page.href}
                    className="-my-[0.04em] overflow-hidden py-[0.04em]"
                  >
                    <Link
                      href={page.href}
                      tabIndex={tabIndex}
                      onClick={onClose}
                      aria-label={page.label}
                      aria-current={here ? "page" : undefined}
                      style={riseDelay(open, index + 2)}
                      data-menu-link
                      className={cn(
                        riseClass(open),
                        "group flex items-start gap-2 transition-[translate,opacity,color] md:gap-4",
                        HOVER_FOCUS,
                        here && "text-menu-text/35",
                      )}
                    >
                      <span className={BIG_TEXT}>
                        <RollingWord text={page.label} />
                      </span>
                      <span className="mt-[0.35em] font-logo-sub text-[0.625rem] leading-none tracking-[0.12em] tabular-nums opacity-60 md:mt-[0.6em] md:text-sm">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Studio row: how to write, where to follow, where we are and the time there. */}
          <Rise open={open} order={PAGES.length + 2} className="mt-8 md:mt-10">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-menu-text/15 pt-5 md:flex md:items-start md:gap-x-14 md:pt-7 lg:gap-x-20">
              <div className="col-span-2 min-w-0">
                <span className={LABEL}>Write to us</span>
                <a
                  href={`mailto:${email}`}
                  tabIndex={tabIndex}
                  className={cn(VALUE, UNDERLINE, "block truncate md:inline")}
                >
                  {email}
                </a>
              </div>

              <div>
                <span className={LABEL}>Follow</span>
                <ul className="flex gap-x-4 md:block">
                  {socialLinks.map((social) => (
                    <li key={social.name}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        tabIndex={tabIndex}
                        className={cn(VALUE, UNDERLINE)}
                      >
                        {social.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className={LABEL}>Studio</span>
                <p className={cn(VALUE, "whitespace-nowrap")}>
                  {basedIn}
                  <span className="ml-2 text-menu-text/40 tabular-nums md:ml-0 md:block">
                    <StudioTime />
                  </span>
                </p>
              </div>

              <div className="col-span-2 flex items-end justify-between gap-6 md:ml-auto md:flex-col md:items-end md:self-stretch">
                <div className="hidden md:block">
                  <PalettePicker tabIndex={tabIndex} />
                </div>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 font-logo-sub text-[0.5625rem] leading-none tracking-[0.12em] text-menu-text/35 uppercase md:justify-end md:text-[0.6875rem]">
                  {LEGAL_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        tabIndex={tabIndex}
                        onClick={onClose}
                        className="transition-colors hover:text-menu-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    &copy; {new Date().getFullYear()}
                    <span className="hidden md:inline"> {SITE_NAME}</span>
                  </li>
                </ul>
              </div>
            </div>
          </Rise>
        </div>
      </div>

      {/* Phones: the colour picker sits under the logo, clear of the links. */}
      <div className="absolute top-24 left-3 md:hidden">
        <PalettePicker tabIndex={tabIndex} />
      </div>
    </div>
  );
}
