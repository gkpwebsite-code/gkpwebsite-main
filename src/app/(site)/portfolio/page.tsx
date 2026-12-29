import type { Metadata } from "next";
import PortfolioView from "@/components/pages/PortfolioPage/PortfolioView";
import { ROUTES } from "@/lib/constants";

/** The same page as home, so search engines are pointed there. */
export const metadata: Metadata = {
  title: "Portfolio",
  alternates: { canonical: ROUTES.HOME },
};

export default function Page() {
  return <PortfolioView />;
}
