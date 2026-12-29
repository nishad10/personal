"use client";

import dynamic from "next/dynamic";
import type { Project } from "@content/projects";

// Each playground is its own chunk, loaded only on the project pages that
// actually have that demo — previously all six shipped in the first load of
// every project page and exactly one was ever rendered. This component is a
// client component because Turbopack groups dynamic imports made from a
// server component into a single chunk; from client code each import gets
// its own chunk, which is the point of the split.
// The widget itself loads as a separate chunk right after hydration; this
// placeholder holds its space so the page does not jump when it arrives.
const loading = () => <div className="demo-loading" aria-hidden="true" />;
const AirportPlayground = dynamic(() => import("./AirportPlayground"), { loading });
const SearchPlayground = dynamic(() => import("./SearchPlayground"), { loading });
const NewTabSimulator = dynamic(() => import("./NewTabSimulator"), { loading });
const FaceMock = dynamic(() => import("./FaceMock"), { loading });
const PrologPlayground = dynamic(() => import("./PrologPlayground"), { loading });
const FruitShopPlayground = dynamic(() => import("./FruitShopPlayground"), { loading });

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
