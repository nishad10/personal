import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { ArrowUpRight, LinkedInIcon } from "@/components/Icons";
import { education, languages, work } from "@content/experience";
import { socials } from "@content/site";
import { techGroups } from "@content/tech";
import TechBadges from "@/components/TechBadges";

export const metadata: Metadata = {
  title: "Experience",
  description: "Work history, technologies and education of Nishad Aherrao.",
};

export default function ExperiencePage() {
  const linkedin = socials.find((s) => s.id === "linkedin" && s.enabled);
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><span className="eyebrow">Experience</span></Reveal>
        <Reveal delay={60}><h1>Where I&apos;ve worked</h1></Reveal>
        <Reveal delay={120}>
          <p className="lead">Security engineering at Meta since 2021, after internships at Facebook and Copart and a computer science degree at UT Arlington.</p>
        </Reveal>
        {linkedin ? (
          <Reveal delay={160}>
            <div className="btn-row" style={{ marginTop: 22 }}>
              <a className="btn" href={linkedin.url} target="_blank" rel="noopener noreferrer"><LinkedInIcon /> View on LinkedIn <ArrowUpRight /></a>
            </div>
          </Reveal>
        ) : null}
      </header>

      <div className="timeline">
        {work.map((c) => (
          <Reveal key={c.company}>
            <section className="tl-item">
              <div className="tl-co">
                <h2>{c.company}</h2>
                <span>{c.roles[c.roles.length - 1].start} to {c.roles[0].end}</span>
              </div>
              <div className="card roles">
                {c.roles.map((r) => (
                  <div className={`role${r.end === "Present" ? " current" : ""}`} key={r.title + r.start}>
                    <h3>{r.title}</h3>
                    {r.team ? <div className="team">{r.team}</div> : null}
                    <div className="when">{r.start} to {r.end}</div>
                    {r.description ? <p className="desc">{r.description}</p> : null}
                    {r.highlights && r.highlights.length > 0 ? (
                      <ul className="hl">{r.highlights.map((h) => (<li key={h}>{h}</li>))}</ul>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        ))}
      </div>

      <section className="section">
        <Reveal>
          <div className="section-head"><div><span className="eyebrow">Toolbox</span><h2>Technologies I work with</h2></div></div>
        </Reveal>
        <Reveal>
          <p className="lead" style={{ marginBottom: 22 }}>Languages, frameworks and tools I&apos;ve used, at work and in my own projects and homelab.</p>
        </Reveal>
        <Reveal><TechBadges groups={techGroups} /></Reveal>
      </section>

      <section className="section">
        <Reveal>
          <div className="section-head"><div><span className="eyebrow">Education</span><h2>Education and languages</h2></div></div>
        </Reveal>
        <div className="grid-2">
          {education.map((e) => (
            <Reveal key={e.school}>
              <div className="card" style={{ height: "100%" }}>
                <div className="card-body role" style={{ padding: 22 }}>
                  <h3>{e.degree}</h3>
                  <div className="team">{e.school}</div>
                  <div className="when">{e.start} to {e.end}</div>
                  <ul className="hl">{e.notes.map((n) => (<li key={n}>{n}</li>))}</ul>
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={80}>
            <div className="card" style={{ height: "100%" }}>
              <div className="card-body" style={{ display: "grid", gap: 14 }}>
                <h3 style={{ fontSize: "1.05rem" }}>Spoken languages</h3>
                <div className="chips">{languages.map((l) => (<span className="chip" key={l} style={{ fontSize: "0.85rem", padding: "6px 12px" }}>{l}</span>))}</div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
