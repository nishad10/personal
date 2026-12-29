import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { AiDiagram, GuestDiagram, NetworkDiagram, StorageDiagram } from "@/components/Diagrams";
import RaidAnim from "@/components/RaidAnim";
import { flows, guests, hardware, homelabIntro, lessons, principles, raidIntro, raidPoints, services, upkeep } from "@content/homelab";

export const metadata: Metadata = {
  title: "Homelab",
  description: "The single-server homelab Nishad Aherrao runs at home: hardware, what it hosts and how it fits together.",
};

const diagrams = [
  {
    title: "Network and access",
    text: "At home, devices talk to the server over the home network, and Pi-hole answers their DNS lookups so ads and trackers never load. Away from home, my own devices join a private Tailscale network and reach the same services.",
    Svg: NetworkDiagram,
  },
  {
    title: "What runs where",
    text: "Proxmox splits one machine into isolated guests — one service each. Home Assistant gets a full virtual machine; everything else runs in lightweight Linux containers. The graphics card is passed through to the AI containers and shared between the model server and the training lab by schedule.",
    Svg: GuestDiagram,
  },
  {
    title: "Storage",
    text: "Two tiers. A fast SSD holds the system and each guest's own disk. Three hard drives in ZFS raidz1 hold the big stuff — media and shared folders — and any one of them can fail without losing data. The deep dive below explains how.",
    Svg: StorageDiagram,
  },
  {
    title: "Local AI",
    text: "A llama.cpp server runs an open-weight language model on the graphics card and exposes it through an OpenAI-style API. Home Assistant and Hermes, my assistant, both use it, so prompts and answers stay on my own hardware. At the moment the card is on loan to reinforcement-learning training, so the model server is paused.",
    Svg: AiDiagram,
  },
];

export default function HomelabPage() {
  return (
    <div className="wrap">
      <header className="page-head">
        <Reveal><span className="eyebrow">Homelab</span></Reveal>
        <Reveal delay={60}><h1>One server, a lot of jobs</h1></Reveal>
        <Reveal delay={120}>
          {homelabIntro.map((p, i) => (<p className="lead" key={i} style={i ? { marginTop: 12 } : undefined}>{p}</p>))}
        </Reveal>
      </header>

      <Reveal>
        <div className="hw">
          {hardware.map((h) => (
            <div className="card" key={h.label}>
              <div className="card-body"><div className="l">{h.label}</div><div className="v">{h.value}</div><div className="n">{h.note}</div></div>
            </div>
          ))}
        </div>
      </Reveal>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">System design</span><h2>How it fits together</h2></div></div></Reveal>
        <div className="diagrams">
          {diagrams.map(({ title, text, Svg }, i) => (
            <Reveal key={title}>
              <figure className="card diagram" style={{ margin: 0 }}>
                <div className="diagram-head"><span className="num">0{i + 1}</span><h3>{title}</h3></div>
                <p>{text}</p>
                <div className="diagram-scroll" tabIndex={0} role="group" aria-label={`${title} diagram, scrollable`}><Svg /></div>
                <div className="scroll-hint">Swipe sideways to see the whole diagram</div>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Flows</span><h2>How the work moves</h2></div></div></Reveal>
        <Reveal>
          <div className="upkeep">
            {flows.map((f) => (
              <div className="card" key={f.title}><div className="card-body"><h3>{f.title}</h3><p>{f.text}</p></div></div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Guest list</span><h2>Every guest, one job</h2></div></div></Reveal>
        <div className="svc">
          {guests.map((g, i) => (
            <Reveal key={g.id} delay={(i % 2) * 60}>
              <div className="card lift" style={{ height: "100%" }}>
                <div className="card-body">
                  <div className="svc-top"><h3>{g.name}</h3><span className="chip">{g.id}</span></div>
                  <div className="what">{g.kind}</div>
                  <p>{g.role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Deep dive</span><h2>How the storage survives a dead drive</h2></div></div></Reveal>
        <Reveal>
          <div style={{ maxWidth: "72ch" }}>
            {raidIntro.map((p, i) => (<p key={i} style={i ? { marginTop: 12 } : undefined}>{p}</p>))}
          </div>
        </Reveal>
        <Reveal>
          <div className="card" style={{ marginTop: 26 }}>
            <div className="card-body">
              <div className="svc-top"><h3>Watch it work</h3><span className="chip accent">raidz1, animated</span></div>
              <RaidAnim />
              <p style={{ color: "var(--muted)", fontSize: "0.92rem", marginTop: 10 }}>
                Simplified to three stripes and tiny 4-bit values, so you can check the maths yourself: ⊕ is XOR — the result has a 1 wherever the two bits differ — and 1010 ⊕ 0110 = 1100. Real ZFS stripes vary in width; the parity trick is exactly the same.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className="upkeep" style={{ marginTop: 20 }}>
            {raidPoints.map((r) => (
              <div className="card" key={r.title}><div className="card-body"><h3>{r.title}</h3><p>{r.text}</p></div></div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Services</span><h2>What I host and how I use it</h2></div></div></Reveal>
        <div className="svc">
          {services.map((s, i) => (
            <Reveal key={s.name} delay={(i % 2) * 60}>
              <div className="card lift" style={{ height: "100%", ...(s.status ? { borderStyle: "dashed" } : {}) }}>
                <div className="card-body">
                  <div className="svc-top"><h3>{s.name}</h3>{s.status ? <span className="chip accent">{s.status}</span> : <span className="chip">{s.group}</span>}</div>
                  <div className="what">{s.what}</div>
                  <p>{s.use}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Upkeep</span><h2>Keeping it healthy</h2></div></div></Reveal>
        <Reveal>
          <div className="upkeep">
            {upkeep.map((u) => (
              <div className="card" key={u.title}><div className="card-body"><h3>{u.title}</h3><p>{u.text}</p></div></div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Principles</span><h2>House rules</h2></div></div></Reveal>
        <Reveal><ol className="lessons" style={{ margin: 0, padding: 0 }}>{principles.map((p) => (<li key={p}>{p}</li>))}</ol></Reveal>
      </section>

      <section className="section">
        <Reveal><div className="section-head"><div><span className="eyebrow">Notes</span><h2>Things it has taught me</h2></div></div></Reveal>
        <Reveal><ol className="lessons" style={{ margin: 0, padding: 0 }}>{lessons.map((l) => (<li key={l}>{l}</li>))}</ol></Reveal>
      </section>
    </div>
  );
}
