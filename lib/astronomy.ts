/**
 * Astronomical coordinate transforms, spherical projections, planetary ephemeris,
 * and stellar color physics (Epoch J2000.0 / ICRS).
 *
 * Coordinate convention for 3D Cartesian (right-handed, matching Three.js):
 *   +X = Vernal Equinox (RA 0h, Dec 0°)
 *   +Y = North Celestial Pole (Dec +90°)
 *   -Z = June Solstice RA (RA 6h, Dec 0°)
 *   -X = Autumnal Equinox (RA 12h, Dec 0°)
 *   +Z = December Solstice RA (RA 18h, Dec 0°)
 *
 * This is a proper right-handed rotation (det = +1) of standard ICRS (x, y, z):
 *   (X, Y, Z)_Three = (x_ICRS, z_ICRS, -y_ICRS)
 */

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

/** Mean obliquity of the ecliptic at J2000.0 (IAU 2006 / USNO) */
export const OBLIQUITY_J2000_DEG = 23.4392911;
export const OBLIQUITY_J2000_RAD = OBLIQUITY_J2000_DEG * DEG2RAD;

/** IAU J2000 Galactic coordinate system constants */
export const NGP_RA_DEG = 192.85948;
export const NGP_DEC_DEG = 27.12825;
export const L_NCP_DEG = 122.93192;

export const AU_KM = 149_597_870.7;

export type RGB = readonly [number, number, number];

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface EquatorialCoords {
  raDeg: number;
  decDeg: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  visible: boolean;
}

export interface SaturnEphemeris {
  raDeg: number;
  decDeg: number;
  eclipticLonDeg: number;
  eclipticLatDeg: number;
  distanceAU: number;
  distanceBillionKm: number;
  constellation: string;
  dateLabel: string;
}

/** Convert hours, minutes, seconds of Right Ascension to degrees [0, 360). */
export function hmsToDeg(hours: number, minutes = 0, seconds = 0): number {
  return (((hours + minutes / 60 + seconds / 3600) * 15) % 360 + 360) % 360;
}

/** Convert signed degrees, arcminutes, arcseconds of Declination to decimal degrees. */
export function dmsToDeg(sign: 1 | -1, deg: number, min = 0, sec = 0): number {
  return sign * (Math.abs(deg) + min / 60 + sec / 3600);
}

/** Format Right Ascension in degrees as "HHh MMm" (or with seconds). */
export function formatRA(raDeg: number, includeSeconds = false): string {
  const norm = ((raDeg % 360) + 360) % 360;
  const totalSec = Math.round((norm / 15) * 3600);
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (includeSeconds) {
    return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }
  const roundedMin = Math.round((norm / 15) * 60);
  const rh = Math.floor(roundedMin / 60) % 24;
  const rm = roundedMin % 60;
  return `${String(rh).padStart(2, "0")}h ${String(rm).padStart(2, "0")}m`;
}

/** Format Declination in degrees as "±DD° MM'". */
export function formatDec(decDeg: number): string {
  const sign = decDeg < 0 ? "−" : "+";
  const absMin = Math.round(Math.abs(decDeg) * 60);
  const d = Math.floor(absMin / 60);
  const m = absMin % 60;
  return `${sign}${String(d).padStart(2, "0")}° ${String(m).padStart(2, "0")}'`;
}

/**
 * Convert J2000 equatorial coordinates to right-handed 3D Three.js Cartesian coordinates.
 * +X = RA 0h, +Y = NCP (+90°), -Z = RA 6h, +Z = RA 18h.
 */
export function raDecToCartesian(raDeg: number, decDeg: number, radius = 1): Vec3 {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosDec = Math.cos(dec);
  return {
    x: radius * cosDec * Math.cos(ra),
    y: radius * Math.sin(dec),
    z: -radius * cosDec * Math.sin(ra),
  };
}

/**
 * Convert IAU J2000 Galactic coordinates (l, b in degrees) to Equatorial J2000 (RA, Dec in degrees).
 */
export function galacticToEquatorial(lDeg: number, bDeg: number): EquatorialCoords {
  const aNgp = NGP_RA_DEG * DEG2RAD;
  const dNgp = NGP_DEC_DEG * DEG2RAD;
  const lNcp = L_NCP_DEG * DEG2RAD;
  const l = lDeg * DEG2RAD;
  const b = bDeg * DEG2RAD;

  const sinDec =
    Math.sin(b) * Math.sin(dNgp) + Math.cos(b) * Math.cos(dNgp) * Math.cos(lNcp - l);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = Math.cos(b) * Math.sin(lNcp - l);
  const x =
    Math.sin(b) * Math.cos(dNgp) - Math.cos(b) * Math.sin(dNgp) * Math.cos(lNcp - l);
  const ra = (((Math.atan2(y, x) + aNgp) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  return { raDeg: ra * RAD2DEG, decDeg: dec * RAD2DEG };
}

/**
 * Convert Equatorial J2000 (RA, Dec in degrees) to IAU Galactic coordinates (l, b in degrees).
 */
export function equatorialToGalactic(raDeg: number, decDeg: number): { lDeg: number; bDeg: number } {
  const aNgp = NGP_RA_DEG * DEG2RAD;
  const dNgp = NGP_DEC_DEG * DEG2RAD;
  const lNcp = L_NCP_DEG * DEG2RAD;
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;

  const sinB =
    Math.sin(dec) * Math.sin(dNgp) + Math.cos(dec) * Math.cos(dNgp) * Math.cos(ra - aNgp);
  const b = Math.asin(Math.max(-1, Math.min(1, sinB)));

  const y = Math.cos(dec) * Math.sin(ra - aNgp);
  const x =
    Math.sin(dec) * Math.cos(dNgp) - Math.cos(dec) * Math.sin(dNgp) * Math.cos(ra - aNgp);
  const l = (((lNcp - Math.atan2(y, x)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  return { lDeg: l * RAD2DEG, bDeg: b * RAD2DEG };
}

/**
 * Convert J2000 Ecliptic longitude & latitude (degrees) to Equatorial J2000 (RA, Dec in degrees).
 */
export function eclipticToEquatorial(lonDeg: number, latDeg = 0): EquatorialCoords {
  const lon = lonDeg * DEG2RAD;
  const lat = latDeg * DEG2RAD;
  const eps = OBLIQUITY_J2000_RAD;

  const sinDec = Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps);
  const x = Math.cos(lon);
  const ra = (((Math.atan2(y, x) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));

  return { raDeg: ra * RAD2DEG, decDeg: dec * RAD2DEG };
}

/** Great-circle angular separation between two sky positions in degrees. */
export function angularSeparationDeg(
  ra1Deg: number,
  dec1Deg: number,
  ra2Deg: number,
  dec2Deg: number
): number {
  const a = raDecToCartesian(ra1Deg, dec1Deg, 1);
  const b = raDecToCartesian(ra2Deg, dec2Deg, 1);
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  return Math.acos(dot) * RAD2DEG;
}

/**
 * True geocentric gnomonic (tangent-plane) projection for star charts.
 * Standard astronomical orientation (southUp = false):
 *   North = UP (-y in SVG/Canvas), East (+RA) = LEFT (-x in SVG/Canvas).
 * Southern Hemisphere meridian view (southUp = true):
 *   Pure 180° rotation (never mirror-reversed): South = UP (-y), East = RIGHT (+x).
 * Returned (x, y) are in radians on the tangent plane.
 */
export function projectGnomonic(
  raDeg: number,
  decDeg: number,
  centerRaDeg: number,
  centerDecDeg: number,
  southUp = false
): ProjectedPoint {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const ra0 = centerRaDeg * DEG2RAD;
  const dec0 = centerDecDeg * DEG2RAD;

  const dRa = ra - ra0;
  const cosC = Math.sin(dec0) * Math.sin(dec) + Math.cos(dec0) * Math.cos(dec) * Math.cos(dRa);
  if (cosC <= 0.05) {
    return { x: 0, y: 0, visible: false };
  }

  // Standard tangent-plane coordinates: xi positive East, eta positive North
  const xi = (Math.cos(dec) * Math.sin(dRa)) / cosC;
  const eta = (Math.cos(dec0) * Math.sin(dec) - Math.sin(dec0) * Math.cos(dec) * Math.cos(dRa)) / cosC;

  // Geocentric sky screen coordinates (y increases downward)
  const sx = southUp ? xi : -xi;
  const sy = southUp ? eta : -eta;
  return { x: sx, y: sy, visible: true };
}

/**
 * Conformal geocentric stereographic projection for wide-field sky views.
 * Preserves local constellation shapes and angles across wide fields (up to ~140°).
 * Never mirror-reverses; rollDeg applies a pure counter-clockwise screen rotation.
 */
export function projectStereographic(
  raDeg: number,
  decDeg: number,
  centerRaDeg: number,
  centerDecDeg: number,
  rollDeg = 0
): ProjectedPoint {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const ra0 = centerRaDeg * DEG2RAD;
  const dec0 = centerDecDeg * DEG2RAD;

  const dRa = ra - ra0;
  const cosC = Math.sin(dec0) * Math.sin(dec) + Math.cos(dec0) * Math.cos(dec) * Math.cos(dRa);
  if (cosC <= -0.85) {
    return { x: 0, y: 0, visible: false };
  }

  const k = 2 / (1 + cosC);
  // Geocentric sky view: East (+RA) = LEFT (-x), North (+Dec) = UP (-y)
  const sx0 = -k * Math.cos(dec) * Math.sin(dRa);
  const sy0 = -k * (Math.cos(dec0) * Math.sin(dec) - Math.sin(dec0) * Math.cos(dec) * Math.cos(dRa));

  if (rollDeg === 0) {
    return { x: sx0, y: sy0, visible: true };
  }

  const roll = rollDeg * DEG2RAD;
  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);
  return {
    x: sx0 * cosR - sy0 * sinR,
    y: sx0 * sinR + sy0 * cosR,
    visible: true,
  };
}

/**
 * Convert B-V color index to physical star RGB via Ballesteros (2012) effective
 * temperature approximation and calibrated perceptual blackbody chromaticity.
 */
export function bvToRgb(bv: number): RGB {
  const clamped = Math.max(-0.35, Math.min(2.0, bv));
  // Ballesteros (2012) T_eff approximation in Kelvin
  const t = 4600 * (1 / (0.92 * clamped + 1.7) + 1 / (0.92 * clamped + 0.62));

  // Piecewise blackbody RGB curve tuned for high-contrast astronomy rendering
  const t100 = t / 100;
  let r: number;
  let g: number;
  let b: number;

  if (t100 <= 66) {
    r = 255;
    g = Math.max(0, Math.min(255, 99.4708 * Math.log(Math.max(1, t100)) - 161.1196));
    b =
      t100 <= 19
        ? 0
        : Math.max(0, Math.min(255, 138.5177 * Math.log(t100 - 10) - 305.0448));
  } else {
    r = Math.max(0, Math.min(255, 329.6987 * Math.pow(t100 - 60, -0.1332)));
    g = Math.max(0, Math.min(255, 288.1222 * Math.pow(t100 - 60, -0.0755)));
    b = 255;
  }

  // Slight lift toward white so stars read crisply on deep dark backgrounds while
  // preserving unmistakable spectral hues (blue O/B, white A, gold G, fiery orange-red K/M).
  const blend = 0.08;
  return [
    Math.round(r + (255 - r) * blend),
    Math.round(g + (255 - g) * blend),
    Math.round(b + (255 - b) * blend),
  ] as const;
}

export function bvToHex(bv: number): string {
  const [r, g, b] = bvToRgb(bv);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/** Deterministic PRNG (Mulberry32) for repeatable starfields with zero jitter. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// JPL Standish (1800–2050 AD) Keplerian Ephemeris for Earth & Saturn
// ============================================================================

interface OrbitalElements {
  a0: number;
  da: number;
  e0: number;
  de: number;
  I0: number;
  dI: number;
  L0: number;
  dL: number;
  w0: number;
  dw: number;
  O0: number;
  dO: number;
}

const EARTH_ELEMENTS: OrbitalElements = {
  a0: 1.00000261,
  da: 0.00000562,
  e0: 0.01671123,
  de: -0.00004392,
  I0: -0.00001531,
  dI: -0.01294668,
  L0: 100.46457166,
  dL: 35999.37244981,
  w0: 102.93768193,
  dw: 0.32327364,
  O0: 0.0,
  dO: 0.0,
};

const SATURN_ELEMENTS: OrbitalElements = {
  a0: 9.53667594,
  da: -0.0012506,
  e0: 0.05386179,
  de: -0.00050991,
  I0: 2.48599187,
  dI: 0.00193609,
  L0: 49.95424423,
  dL: 1222.49362201,
  w0: 92.59887831,
  dw: -0.41897216,
  O0: 113.66242448,
  dO: -0.28867794,
};

function dateToJulianDay(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5;
}

function heliocentricEclipticJ2000(el: OrbitalElements, T: number): Vec3 {
  const a = el.a0 + el.da * T;
  const e = el.e0 + el.de * T;
  const inc = (el.I0 + el.dI * T) * DEG2RAD;
  const L = el.L0 + el.dL * T;
  const wbar = el.w0 + el.dw * T;
  const Om = (el.O0 + el.dO * T) * DEG2RAD;
  const w = (wbar - (el.O0 + el.dO * T)) * DEG2RAD;

  let mDeg = (((L - wbar) % 360) + 360) % 360;
  if (mDeg > 180) mDeg -= 360;
  const M = mDeg * DEG2RAD;

  // Newton–Raphson solution of Kepler's equation M = E - e sin(E)
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) {
    const dE = (M - (E - e * Math.sin(E))) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-10) break;
  }

  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cw = Math.cos(w);
  const sw = Math.sin(w);
  const cO = Math.cos(Om);
  const sO = Math.sin(Om);
  const cI = Math.cos(inc);
  const sI = Math.sin(inc);

  return {
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: sw * sI * xp + cw * sI * yp,
  };
}

/** Approximate IAU ecliptic constellation for a planet near the ecliptic (|β| < 3°). */
function eclipticConstellation(raDeg: number, decDeg: number): string {
  const raH = (((raDeg % 360) + 360) % 360) / 15;
  // Cetus briefly dips close to the ecliptic around RA 0h10m–0h48m at low southern/near-0° Dec
  if (raH >= 0.15 && raH <= 0.8 && decDeg < 2.2) return "Cetus";
  if (raH < 1.85) return "Pisces";
  if (raH < 3.45) return "Aries";
  if (raH < 5.95) return "Taurus";
  if (raH < 7.95) return "Gemini";
  if (raH < 9.35) return "Cancer";
  if (raH < 11.95) return "Leo";
  if (raH < 14.35) return "Virgo";
  if (raH < 16.0) return "Libra";
  if (raH < 16.5) return "Scorpius";
  if (raH < 17.75) return "Ophiuchus";
  if (raH < 20.1) return "Sagittarius";
  if (raH < 21.95) return "Capricornus";
  if (raH < 23.6) return "Aquarius";
  return "Pisces";
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Compute Saturn's live geocentric J2000 equatorial position and Earth–Saturn distance
 * using JPL Standish Keplerian elements (accurate to ~0.1° across 1800–2050).
 */
export function computeSaturnEphemeris(date: Date): SaturnEphemeris {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;

  const earth = heliocentricEclipticJ2000(EARTH_ELEMENTS, T);
  const saturn = heliocentricEclipticJ2000(SATURN_ELEMENTS, T);

  const dx = saturn.x - earth.x;
  const dy = saturn.y - earth.y;
  const dz = saturn.z - earth.z;
  const distanceAU = Math.hypot(dx, dy, dz);

  const eclipticLonDeg = (((Math.atan2(dy, dx) * RAD2DEG) % 360) + 360) % 360;
  const eclipticLatDeg = Math.asin(Math.max(-1, Math.min(1, dz / distanceAU))) * RAD2DEG;

  const cosE = Math.cos(OBLIQUITY_J2000_RAD);
  const sinE = Math.sin(OBLIQUITY_J2000_RAD);
  const xEq = dx;
  const yEq = dy * cosE - dz * sinE;
  const zEq = dy * sinE + dz * cosE;

  const raDeg = (((Math.atan2(yEq, xEq) * RAD2DEG) % 360) + 360) % 360;
  const decDeg = Math.asin(Math.max(-1, Math.min(1, zEq / distanceAU))) * RAD2DEG;

  return {
    raDeg,
    decDeg,
    eclipticLonDeg,
    eclipticLatDeg,
    distanceAU,
    distanceBillionKm: (distanceAU * AU_KM) / 1e9,
    constellation: eclipticConstellation(raDeg, decDeg),
    dateLabel: `${SHORT_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
  };
}
