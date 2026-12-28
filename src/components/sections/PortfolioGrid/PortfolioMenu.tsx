"use client";

import { GK_MASK, GK_SIZE } from "@/lib/monogram";
import { cn } from "@/lib/utils";

export type PortfolioView = "grid" | "index";

/** The GK monogram in the bottom-left corner: switches between the photo grid and the text index. */
export default function PortfolioMenu({
  view,
  onToggleView,
}: {
  view: PortfolioView;
  onToggleView: () => void;
}) {
  return (
    <div
      data-category-filter
      className="pointer-events-none fixed bottom-0 left-0 z-50 pb-8 pl-5 text-paper mix-blend-difference md:pb-12 md:pl-8"
    >
      <button
        type="button"
        aria-label={
          view === "grid" ? "Open the index of couples" : "Back to the photos"
        }
        data-intro-from="bottom"
        onClick={onToggleView}
        className="pointer-events-auto block cursor-pointer"
      >
        <span
          aria-hidden="true"
          className={cn(
            "block bg-current transition-[scale] duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)]",
            GK_SIZE,
            GK_MASK,
            view === "index" && "scale-[0.82]",
          )}
        />
      </button>
    </div>
  );
}
