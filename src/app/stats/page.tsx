import type { Metadata } from "next";
import StatsView from "@/components/StatsView";
import { routeTitles } from "@/lib/routes";

export const metadata: Metadata = { title: "Stats", robots: { index: false, follow: false } };

/** Private page: it shows nothing until the stats key is entered. Not linked from anywhere. */
export default function StatsPage() {
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="eyebrow">Private</span>
        <h1>Visit stats</h1>
      </header>
      <StatsView titles={routeTitles()} />
    </div>
  );
}
