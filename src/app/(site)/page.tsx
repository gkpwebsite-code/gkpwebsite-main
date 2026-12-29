import type { Metadata } from "next";
import HomeView from "@/components/pages/HomePage/HomeView";
import { ROUTES } from "@/lib/constants";
import { getSeo } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: (await getSeo()).homeTitle },
    alternates: { canonical: ROUTES.HOME },
  };
}

export default function Page() {
  return <HomeView />;
}
