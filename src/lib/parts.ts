/**
 * The playground data is stored as several small files so that no single file is large.
 * `<name>.json` is a small header with a `parts` count; the pieces are `<name>.0.json`, `<name>.1.json`, ...
 */
export async function loadParts<H extends { parts: number }, P>(name: string): Promise<{ head: H; parts: P[] }> {
  const get = async (file: string) => {
    const r = await fetch(`/data/${file}`);
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    return r.json();
  };
  const head = (await get(`${name}.json`)) as H;
  const parts = (await Promise.all(Array.from({ length: head.parts }, (_, i) => get(`${name}.${i}.json`)))) as P[];
  return { head, parts };
}
