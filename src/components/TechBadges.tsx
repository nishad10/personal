import * as icons from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import type { TechGroup } from "@content/tech";

/** Brand colours that are too dark to read on the site background are swapped for a light grey. */
function readable(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance < 0.38 ? "#dfe5ee" : `#${hex}`;
}

function lookup(slug?: string): SimpleIcon | undefined {
  if (!slug) return undefined;
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  return (icons as unknown as Record<string, SimpleIcon>)[key];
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
