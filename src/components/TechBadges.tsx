import {
  siJavascript, siTypescript, siPython, siCplusplus, siGnubash, siHtml5, siCss,
  siReact, siRedux, siNextdotjs, siReactrouter, siMui, siWebpack, siBabel, siGooglechrome,
  siNodedotjs, siExpress, siMongodb, siFirebase, siDiscord, siTelegram, siSpotify,
  siOpencv, siNumpy, siDocker, siGit, siGithub, siNpm, siYarn, siEslint, siVercel, siNetlify,
  siProxmox, siLinux, siOpenzfs, siHomeassistant, siGrafana, siInfluxdb, siTailscale,
  siPihole, siRaspberrypi, siPlex, siImmich, siNvidia,
  type SimpleIcon,
} from "simple-icons";
import type { TechGroup } from "@content/tech";

/**
 * The icons actually used by content/tech.ts, imported by name. The old
 * namespace import (`import * as icons`) pulled the whole ~3,300-icon,
 * 26 MB package into the module graph and defeated tree-shaking — harmless
 * while this stays a server component, a multi-MB footgun the day it is
 * imported into a client component. Add new slugs here as content grows.
 */
const ICONS: Record<string, SimpleIcon> = {
  javascript: siJavascript, typescript: siTypescript, python: siPython, cplusplus: siCplusplus,
  gnubash: siGnubash, html5: siHtml5, css: siCss,
  react: siReact, redux: siRedux, nextdotjs: siNextdotjs, reactrouter: siReactrouter,
  mui: siMui, webpack: siWebpack, babel: siBabel, googlechrome: siGooglechrome,
  nodedotjs: siNodedotjs, express: siExpress, mongodb: siMongodb, firebase: siFirebase,
  discord: siDiscord, telegram: siTelegram, spotify: siSpotify,
  opencv: siOpencv, numpy: siNumpy, docker: siDocker, git: siGit, github: siGithub,
  npm: siNpm, yarn: siYarn, eslint: siEslint, vercel: siVercel, netlify: siNetlify,
  proxmox: siProxmox, linux: siLinux, openzfs: siOpenzfs, homeassistant: siHomeassistant,
  grafana: siGrafana, influxdb: siInfluxdb, tailscale: siTailscale, pihole: siPihole,
  raspberrypi: siRaspberrypi, plex: siPlex, immich: siImmich, nvidia: siNvidia,
};

/** Brand colours that are too dark to read on the site background are swapped for a light grey. */
function readable(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance < 0.38 ? "#dfe5ee" : `#${hex}`;
}

function lookup(slug?: string): SimpleIcon | undefined {
  return slug ? ICONS[slug] : undefined;
}

function monogram(name: string): string {
  const letters = name.replace(/[^A-Za-z+]/g, "");
  return letters.length <= 3 ? letters : letters.slice(0, 2);
}

export default function TechBadges({ groups }: { groups: TechGroup[] }) {
  return (
    <div className="tech">
      {groups.map((g) => (
        <section className="tech-group" key={g.title} aria-label={g.title}>
          <h3>{g.title}</h3>
          {g.note ? <p className="tech-note">{g.note}</p> : null}
          <ul className="badges">
            {g.items.map((t) => {
              const icon = lookup(t.icon);
              return (
                <li className="badge" key={t.name}>
                  {icon ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ color: readable(icon.hex) }}>
                      <path d={icon.path} fill="currentColor" />
                    </svg>
                  ) : (
                    <span className="mono-ic" aria-hidden="true">{monogram(t.name)}</span>
                  )}
                  <span>{t.name}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
