import Link from "next/link";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";
import BlackHole from "@/components/BlackHole";
import { ArrowRight, SocialIcon } from "@/components/Icons";
import { activeSocials, site } from "@content/site";
import { featuredProjects } from "@content/projects";
import { work, education } from "@content/experience";
import { services } from "@content/homelab";
import { assetOr } from "@/lib/assets";
import { formatDate, getPosts } from "@/lib/blog";

export default function Home() {
  const photo = assetOr(site.photo, site.photoFallback);
  const posts = getPosts().slice(0, 2);
  const roles = work.flatMap((c) => c.roles.map((r) => ({ ...r, company: c.company }))).slice(0, 3);
  const hosted = services.slice(0, 6).map((s) => s.name);

  return (
    <div className="wrap">
      <section className="hero">
        <BlackHole />
        <div className="hero-main">
          {/* One portrait, two treatments: the spans dress it as the
              "orbital" portrait in horizon mode and the "halo" portrait in
              singularity mode (see .hero-photo in globals.css). The black
              hole itself stays empty — the portrait never goes inside it. */}
          <Reveal delay={40} className="hero-photo">
            <span className="hp-glow" aria-hidden="true" />
            <span className="hp-ring hp-ring-2" aria-hidden="true" />
            <span className="hp-ring hp-ring-1" aria-hidden="true" />
            <span className="hp-star" aria-hidden="true" />
            <span className="hp-arc" aria-hidden="true" />
            <span className="hp-arc2" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={`Portrait of ${site.name}`} width={460} height={460} />
            <span className="hp-label" aria-hidden="true" />
          </Reveal>
          <Reveal><span className="eyebrow">{site.role} at {site.company}</span></Reveal>
          <Reveal delay={60}><h1>Hi, I&apos;m <span className="grad-text">{site.shortName}</span>.</h1></Reveal>
          <Reveal delay={120}>
            {site.intro.map((p, i) => (
              <p className="lead" key={i}>{i === 0 ? p.replace(/^Hi, I'm Nishad\.\s*/, "") : p}</p>
            ))}
          </Reveal>
          <Reveal delay={180}>
            <div className="btn-row">
              {activeSocials.map((s) => (
                <a className="btn" key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me">
                  <SocialIcon id={s.id} /> {s.label}
                </a>
              ))}
              <Link className="btn primary" href="/projects">See projects <ArrowRight /></Link>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <p className="hero-loc"><i /> {site.location}</p>
          </Reveal>
        </div>
        <span className="bh-tag" aria-hidden="true" />
        <span className="light-note" aria-hidden="true">this is as light as it gets.</span>
      </section>

      <Reveal>
        <dl className="facts">
          {site.facts.map((f) => (
            <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
          ))}
        </dl>
      </Reveal>

      <section className="section">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Projects</span><h2>Things I&apos;ve built</h2></div>
            <Link className="more" href="/projects">All projects <ArrowRight className="i" /></Link>
          </div>
        </Reveal>
        <div className="grid-3">
          {featuredProjects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 70}><ProjectCard project={p} /></Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">More</span><h2>Work, homelab and writing</h2></div>
          </div>
        </Reveal>
        <div className="grid-3">
          <Reveal>
            <div className="card lift" style={{ height: "100%" }}>
              <div className="card-body teaser">
                <h3>Experience</h3>
                <ul className="mini-list">
                  {roles.map((r) => (
                    <li key={r.title + r.start}>
                      <span className="a">{r.title}{r.team ? `, ${r.team}` : ""}</span>
                      <span className="b">{r.company} · {r.start} to {r.end}</span>
                    </li>
                  ))}
                  <li>
                    <span className="a">{education[0].degree}</span>
                    <span className="b">{education[0].school}</span>
                  </li>
                </ul>
                <Link className="more" href="/experience">Full history <ArrowRight className="i" /></Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={70}>
            <div className="card lift" style={{ height: "100%" }}>
              <div className="card-body teaser">
                <h3>Homelab</h3>
                <p className="muted">One Proxmox server at home that runs my media, photos, documents, smart home and a local language model.</p>
                <div className="chips">
                  {hosted.map((h) => (<span className="chip" key={h}>{h}</span>))}
                </div>
                <Link className="more" href="/homelab">How it&apos;s set up <ArrowRight className="i" /></Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={140}>
            <div className="card lift" style={{ height: "100%" }}>
              <div className="card-body teaser">
                <h3>Blog</h3>
                <ul className="mini-list">
                  {posts.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/blog/${p.slug}`}>
                        <span className="a">{p.title}</span>
                      </Link>
                      <span className="b">{formatDate(p.date)}</span>
                    </li>
                  ))}
                </ul>
                <Link className="more" href="/blog">All posts <ArrowRight className="i" /></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
