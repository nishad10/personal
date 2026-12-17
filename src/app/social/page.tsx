import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { ArrowUpRight, PinIcon, SocialIcon } from "@/components/Icons";
import { activeSocials, site } from "@content/site";
import { assetOr } from "@/lib/assets";

export const metadata: Metadata = { title: "Social", description: "Where to find Nishad Aherrao online." };

export default function SocialPage() {
  const photo = assetOr(site.photo, site.photoFallback);
  return (
    <div className="wrap">
      <header className="page-head" style={{ textAlign: "center", paddingBottom: 20 }}>
        <Reveal><span className="eyebrow">Social</span></Reveal>
        <Reveal delay={60}><h1>Find me online</h1></Reveal>
      </header>
      <div className="bc-wrap">
        <Reveal delay={120} className="card bc">
          <div className="bc-top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={`Portrait of ${site.name}`} width={92} height={92} />
            <div>
              <h2>{site.name}</h2>
              <div className="r">{site.role} at {site.company}</div>
              <div className="loc"><PinIcon /> {site.location}</div>
            </div>
          </div>
          <ul className="bc-links">
            {activeSocials.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer me">
                  <span className="ic"><SocialIcon id={s.id} /></span>
                  <span><span className="lb">{s.label}</span><br /><span className="hd">{s.handle}</span></span>
                  <span className="go"><ArrowUpRight /></span>
                </a>
              </li>
            ))}
          </ul>
          <div className="bc-foot"><span>@{site.handle}</span><span>English · Hindi · Marathi</span></div>
        </Reveal>
      </div>
    </div>
  );
}
