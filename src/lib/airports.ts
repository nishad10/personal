/**
 * The closestAirport project, ported from C++ to TypeScript so it can run in the browser.
 *
 * Same constants and the same steps as `closestAirport.cpp`: take the airports inside a box
 * around the point, measure great-circle (haversine) distance to those, and grow the box by
 * 250 km until the five closest are all inside the radius.
 *
 * This file has no imports so the build scripts can load it directly with Node.
 */
export const EARTH_RADIUS_KM = 6372.8;
export const KM_PER_DEGREE = 111.045;
export const KM_TO_MILES = 0.621371;
export const START_RADIUS_KM = 250;
export const WANTED = 5;

/** One row of `public/data/airports.json`: [name, city, country, IATA code, latitude, longitude]. */
export type AirportRow = [string, string, string, string, number, number];

export type Nearest = {
  name: string;
  city: string;
  country: string;
  iata: string;
  lat: number;
  lon: number;
  km: number;
  miles: number;
};

export type NearestResult = {
  results: Nearest[];
  /** How many airports were inside the final box, so had their distance measured. */
  searched: number;
  total: number;
  /** Final box radius in km. */
  radiusKm: number;
  /** How many times the box was drawn (1 = the first 250 km box was enough). */
  passes: number;
};

const rad = (deg: number) => (Math.PI * deg) / 180;

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const la1 = rad(lat1);
  const la2 = rad(lat2);
  const dLa = la2 - la1;
  const dLo = rad(lon2) - rad(lon1);
  const c = Math.asin(
    Math.sqrt(Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLo / 2) * Math.sin(dLo / 2)),
  );
  return 2 * EARTH_RADIUS_KM * c;
}

/** Indexes of the airports inside a box of `radius` km around the point. */
function inBox(rows: AirportRow[], lat: number, lon: number, radius: number): number[] {
  const latRange = radius / KM_PER_DEGREE;
  // A degree of longitude gets shorter towards the poles, so size the box by its edge nearest a pole.
  const edgeLat = Math.min(90, Math.abs(lat) + latRange);
  const shrink = Math.cos(rad(edgeLat));
  const lonRange = shrink > 1e-6 ? Math.min(180, radius / (KM_PER_DEGREE * shrink)) : 180;

  const picked: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (Math.abs(rows[i][4] - lat) > latRange) continue;
    let dLon = Math.abs(rows[i][5] - lon);
    if (dLon > 180) dLon = 360 - dLon;
    if (dLon > lonRange) continue;
    picked.push(i);
  }
  return picked;
}

export function nearestAirports(rows: AirportRow[], lat: number, lon: number): NearestResult {
  let radius = START_RADIUS_KM;
  let passes = 0;
  for (;;) {
    passes++;
    const box = inBox(rows, lat, lon, radius)
      .map((i) => ({ i, km: haversineKm(lat, lon, rows[i][4], rows[i][5]) }))
      .sort((a, b) => a.km - b.km || a.i - b.i);
    const done = box.length === rows.length || (box.length >= WANTED && box[WANTED - 1].km <= radius);
    if (done) {
      return {
        results: box.slice(0, WANTED).map(({ i, km }) => ({
          name: rows[i][0],
          city: rows[i][1],
          country: rows[i][2],
          iata: rows[i][3],
          lat: rows[i][4],
          lon: rows[i][5],
          km,
          miles: km * KM_TO_MILES,
        })),
        searched: box.length,
        total: rows.length,
        radiusKm: radius,
        passes,
      };
    }
    radius += START_RADIUS_KM;
  }
}

/** Measures every airport. Only used to check the box search gives the same answer. */
export function nearestBruteForce(rows: AirportRow[], lat: number, lon: number): { i: number; km: number }[] {
  return rows
    .map((r, i) => ({ i, km: haversineKm(lat, lon, r[4], r[5]) }))
    .sort((a, b) => a.km - b.km || a.i - b.i)
    .slice(0, WANTED);
}

/** Splits one line of OpenFlights `airports.dat`. Text fields are quoted and may contain commas. */
export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if ((c === "\\" || c === '"') && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      fields.push(field);
      field = "";
    } else if (c !== "\r" && c !== "\n") field += c;
  }
  fields.push(field);
  return fields;
}
