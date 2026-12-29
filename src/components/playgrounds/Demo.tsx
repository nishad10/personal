import dynamic from "next/dynamic";
import type { Project } from "@content/projects";

// Each playground is its own chunk, loaded only on the project pages that
// actually have that demo — previously all six shipped in the first load of
// every project page and exactly one was ever rendered.
const AirportPlayground = dynamic(() => import("./AirportPlayground"));
const SearchPlayground = dynamic(() => import("./SearchPlayground"));
const NewTabSimulator = dynamic(() => import("./NewTabSimulator"));
const FaceMock = dynamic(() => import("./FaceMock"));
const PrologPlayground = dynamic(() => import("./PrologPlayground"));
const FruitShopPlayground = dynamic(() => import("./FruitShopPlayground"));

export default function Demo({ demo }: { demo: NonNullable<Project["demo"]> }) {
  return (
    <section className="card demo" aria-labelledby="demo-title">
      <div className="demo-head">
        <span className={`demo-kind ${demo.kind}`}>{demo.label ?? (demo.kind === "real" ? "Live playground" : "Mock")}</span>
        <h2 id="demo-title">{demo.title}</h2>
        <p>{demo.blurb}</p>
      </div>
      {demo.id === "airport" ? <AirportPlayground /> : null}
      {demo.id === "search" ? <SearchPlayground /> : null}
      {demo.id === "newtab" ? <NewTabSimulator /> : null}
      {demo.id === "face" ? <FaceMock /> : null}
      {demo.id === "prolog" ? <PrologPlayground /> : null}
      {demo.id === "fruitshop" ? <FruitShopPlayground /> : null}
      <noscript><p className="pg-note">This part of the page needs JavaScript.</p></noscript>
    </section>
  );
}
