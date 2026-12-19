import type { Project } from "@content/projects";
import AirportPlayground from "./AirportPlayground";
import SearchPlayground from "./SearchPlayground";
import NewTabSimulator from "./NewTabSimulator";
import FaceMock from "./FaceMock";
import PrologPlayground from "./PrologPlayground";
import FruitShopPlayground from "./FruitShopPlayground";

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
