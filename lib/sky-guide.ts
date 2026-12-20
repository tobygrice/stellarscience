import { hmsToDeg } from "./astronomy";
import {
  CONSTELLATION_FIGURES,
  DEEP_SKY_OBJECTS,
  STAR_BY_ID,
  type ConstellationFigure,
  type DeepSkyObject,
} from "./star-catalog";

export type SkyInspectionTarget =
  | { kind: "constellation"; id: string }
  | { kind: "star"; id: string }
  | { kind: "dso"; id: string };

/**
 * Default Flinders Ranges peak-season Southern Milky Way framing:
 * RA 14h 32m (218°), Dec -53°, pure North-Up conformal stereographic projection.
 * Frames Crux, Centaurus, Omega Centauri, Scorpius, Sagittarius, Carina, Vela,
 * Musca, Triangulum Australe, Lupus, and Ara in the open hero sky.
 */
export const DEFAULT_SKY_CENTER_RA_DEG = 218;
export const DEFAULT_SKY_CENTER_DEC_DEG = -53;

export interface HeroSkyPreset {
  readonly id: string;
  readonly label: string;
  readonly raDeg: number;
  readonly decDeg: number;
  readonly target: SkyInspectionTarget;
}

export const HERO_SKY_PRESETS: readonly HeroSkyPreset[] = [
  {
    id: "crux",
    label: "Crux",
    raDeg: hmsToDeg(12, 30, 0),
    decDeg: -60.2,
    target: { kind: "constellation", id: "crux" },
  },
  {
    id: "centaurus",
    label: "Centaurus",
    raDeg: hmsToDeg(13, 50, 0),
    decDeg: -50.5,
    target: { kind: "constellation", id: "centaurus" },
  },
  {
    id: "scorpius",
    label: "Scorpius",
    raDeg: hmsToDeg(16, 52, 0),
    decDeg: -32.5,
    target: { kind: "constellation", id: "scorpius" },
  },
  {
    id: "omega-centauri",
    label: "Omega Centauri",
    raDeg: hmsToDeg(13, 26, 47.3),
    decDeg: -47.48,
    target: { kind: "dso", id: "omega-centauri" },
  },
  {
    id: "carina-nebula",
    label: "Carina Nebula",
    raDeg: hmsToDeg(10, 45, 8.5),
    decDeg: -59.87,
    target: { kind: "dso", id: "carina-nebula" },
  },
  {
    id: "sagittarius",
    label: "Sagittarius",
    raDeg: hmsToDeg(18, 36, 0),
    decDeg: -29.5,
    target: { kind: "constellation", id: "sagittarius" },
  },
  {
    id: "orion",
    label: "Orion",
    raDeg: hmsToDeg(5, 35, 0),
    decDeg: -1.5,
    target: { kind: "constellation", id: "orion" },
  },
  {
    id: "lmc",
    label: "Magellanic Cloud",
    raDeg: hmsToDeg(5, 23, 34.5),
    decDeg: -69.76,
    target: { kind: "dso", id: "lmc" },
  },
];

export interface ConstellationFieldNote {
  readonly displayName: string;
  readonly epithet: string;
  readonly season: string;
  readonly note: string;
  readonly hasMonthlyGuide?: boolean;
}

export const CONSTELLATION_NOTES: Readonly<Record<string, ConstellationFieldNote>> = {
  crux: {
    displayName: "Crux",
    epithet: "The Southern Cross",
    season: "Circumpolar · Peaks Apr–Jul",
    note: "Smallest of the 88 constellations yet the anchor of southern navigation — extend Gacrux through Acrux 4.5× to locate the South Celestial Pole.",
  },
  centaurus: {
    displayName: "Centaurus",
    epithet: "The Centaur",
    season: "Peaks Apr–Jul",
    note: "Home to the two bright Pointers (Alpha & Beta Centauri) leading straight to Crux, plus the giant globular cluster Omega Centauri.",
  },
  scorpius: {
    displayName: "Scorpius",
    epithet: "The Scorpion",
    season: "Peaks Jun–Oct",
    note: "Passes directly overhead in the Flinders Ranges — anchored by fiery red supergiant Antares with its curved stinger immersed in the Milky Way.",
    hasMonthlyGuide: true,
  },
  sagittarius: {
    displayName: "Sagittarius",
    epithet: "The Teapot & Galactic Core",
    season: "Peaks Jul–Oct",
    note: "Looking toward the spout of Sagittarius gazes straight into the glowing core of the Milky Way, rich with star clouds and nebulae.",
  },
  carina: {
    displayName: "Carina",
    epithet: "The Keel",
    season: "Circumpolar · Peaks Feb–May",
    note: "Anchored by Canopus — the second-brightest star in the night sky — and the dramatic Carina Nebula star-forming complex.",
  },
  vela: {
    displayName: "Vela",
    epithet: "The Sails",
    season: "Peaks Feb–May",
    note: "Once part of the ancient ship Argo Navis, sailing along the Milky Way beside Carina with the blue supergiant binary Gamma Velorum.",
  },
  musca: {
    displayName: "Musca",
    epithet: "The Fly",
    season: "Circumpolar · Peaks Apr–Jul",
    note: "A crisp kite-shaped southern asterism tucked immediately south of the Coalsack Dark Nebula and the foot of Crux.",
  },
  "triangulum-australe": {
    displayName: "Triangulum Australe",
    epithet: "The Southern Triangle",
    season: "Circumpolar · Peaks May–Aug",
    note: "An unmistakable luminous triangle anchored by orange giant Atria, glowing clearly beside the Pointers under dark Flinders skies.",
  },
  lupus: {
    displayName: "Lupus",
    epithet: "The Wolf",
    season: "Peaks May–Aug",
    note: "A chain of hot blue-white stars wedged directly between Centaurus and Scorpius along the northern edge of the Southern Milky Way.",
  },
  ara: {
    displayName: "Ara",
    epithet: "The Altar",
    season: "Peaks Jun–Sep",
    note: "Perched right below the curving tail of Scorpius, rich in faint star clusters revealed effortlessly through 10-inch telescopes.",
  },
  orion: {
    displayName: "Orion",
    epithet: "The Hunter (The Saucepan)",
    season: "Peaks Dec–Mar",
    note: "Seen upside-down from South Australia so the Belt and Sword form 'The Saucepan' — cradling the glowing Orion Nebula (M42).",
    hasMonthlyGuide: true,
  },
  "canis-major": {
    displayName: "Canis Major",
    epithet: "The Great Dog",
    season: "Peaks Jan–Apr",
    note: "Led by Sirius, the brightest star in Earth's night sky, accompanied by dazzling open cluster M41 and luminous blue-white giants.",
    hasMonthlyGuide: true,
  },
  taurus: {
    displayName: "Taurus",
    epithet: "The Bull",
    season: "Peaks Dec–Feb",
    note: "Framed by orange giant Aldebaran in the V-shaped Hyades cluster and the sparkling blue sisters of the Pleiades (M45).",
    hasMonthlyGuide: true,
  },
  "canis-minor": {
    displayName: "Canis Minor",
    epithet: "The Lesser Dog",
    season: "Peaks Jan–Apr",
    note: "Marked by bright yellow-white star Procyon, one of our closest stellar neighbours at just 11.5 light-years away.",
  },
  gemini: {
    displayName: "Gemini",
    epithet: "The Twins",
    season: "Peaks Jan–Mar",
    note: "Rising across the northern SA horizon in summer, crowned by the contrasting twin stars Castor and golden Pollux.",
  },
  leo: {
    displayName: "Leo",
    epithet: "The Lion",
    season: "Peaks Mar–Jun",
    note: "Easily spotted low in the northern sky during autumn, with its curved Sickle asterism anchored by blue-white Regulus.",
  },
  virgo: {
    displayName: "Virgo",
    epithet: "The Maiden",
    season: "Peaks Apr–Jul",
    note: "Led by sparkling blue giant Spica, marking the gateway to the immense Virgo Cluster of distant galaxies.",
  },
  bootes: {
    displayName: "Boötes",
    epithet: "The Herdsman",
    season: "Peaks May–Jul",
    note: "Headlined by fiery orange giant Arcturus — the fourth-brightest star in the sky — low above the northern Flinders horizon.",
  },
  aquila: {
    displayName: "Aquila",
    epithet: "The Eagle",
    season: "Peaks Jul–Oct",
    note: "Soaring across the Great Rift of the Milky Way with fast-spinning white star Altair flanked by Tarazed and Alshain.",
  },
  cygnus: {
    displayName: "Cygnus",
    epithet: "The Northern Cross",
    season: "Peaks Aug–Oct",
    note: "Skims the northern horizon from South Australia during winter and spring, headed by luminous supergiant Deneb.",
  },
  lyra: {
    displayName: "Lyra",
    epithet: "The Harp",
    season: "Peaks Jul–Sep",
    note: "Compact northern constellation anchored by brilliant sapphire-white Vega and home to the famous Ring Nebula (M57).",
  },
  "ursa-major": {
    displayName: "Ursa Major",
    epithet: "The Great Bear",
    season: "Northern Hemisphere",
    note: "Rarely rises above the South Australian horizon, shown here on our full-sky J2000 sphere for complete celestial context.",
  },
  cassiopeia: {
    displayName: "Cassiopeia",
    epithet: "The Queen",
    season: "Northern Hemisphere",
    note: "The iconic W-shaped northern Milky Way constellation, opposite the Southern Cross across the celestial sphere.",
  },
  pegasus: {
    displayName: "Pegasus",
    epithet: "The Winged Horse",
    season: "Peaks Sep–Nov",
    note: "Its crisp Great Square hangs over the northern Flinders sky in spring, pointing the way toward the Andromeda Galaxy.",
  },
  grus: {
    displayName: "Grus",
    epithet: "The Crane",
    season: "Peaks Sep–Dec",
    note: "A graceful spring constellation high overhead in South Australia, led by icy blue Alnair and warm red giant Tiaki.",
  },
  pavo: {
    displayName: "Pavo",
    epithet: "The Peacock",
    season: "Circumpolar · Peaks Jul–Oct",
    note: "Anchored by blue-white Peacock and home to NGC 6752, one of the brightest globular clusters in the southern sky.",
  },
};

export const DSO_NOTES: Readonly<Record<string, string>> = {
  "omega-centauri":
    "Over 10 million ancient stars packed into a shimmering sphere — clearly visible to the naked eye under Flinders Bortle 1 skies and breathtaking through our 10\" Dobsonians.",
  "carina-nebula":
    "Spanning ~300 light-years, one of the largest active star-forming regions in the Milky Way — glowing naked-eye pink-silver and erupting with intricate dust pillars in a telescope.",
  "lagoon-nebula":
    "A luminous interstellar nursery in Sagittarius glowing beside the Galactic Core, cradling a glittering cluster of newborn hot stars.",
  "jewel-box":
    "Perched beside Mimosa in Crux, this compact open cluster sparkles through our telescopes with contrasting sapphire-blue and ruby-red supergiant stars.",
  coalsack:
    "A dense silhouette of interstellar dust 600 light-years away right beside Acrux — famously forming the head of the Emu in the Sky in First Nations astronomy.",
  "ptolemy-cluster":
    "A sprawling naked-eye open cluster of ~80 bright blue-white stars floating right above the stinger of Scorpius — dazzling in binoculars and low-power eyepieces.",
  "butterfly-cluster":
    "Named for the delicate butterfly-wing pattern of its hot young stars, contrasting with a single vivid orange giant perched near the wingtip.",
  "orion-nebula":
    "The closest massive star-forming nebula to Earth, illuminated from within by the four young Trapezium stars nestled in Orion's Sword.",
  lmc: "A satellite dwarf galaxy orbiting the Milky Way at 163,000 light-years — glowing like a detached cloud of starlight in dark Flinders skies and hosting the immense Tarantula Nebula.",
  smc: "Our Milky Way's companion dwarf galaxy at 200,000 light-years, pairing with the jewel-like globular cluster 47 Tucanae in the southern sky.",
  "47-tucanae":
    "The second-brightest globular cluster in the night sky, blazing with a dense golden core right beside the Small Magellanic Cloud.",
  pleiades:
    "The Seven Sisters — a brilliant open cluster of hot blue B-type stars veiled in delicate reflection nebulosity, climbing high over summer skies.",
};

export const CONSTELLATION_BY_ID: ReadonlyMap<string, ConstellationFigure> = new Map(
  CONSTELLATION_FIGURES.map((c) => [c.id, c])
);

export const CONSTELLATION_BY_ABBR: ReadonlyMap<string, ConstellationFigure> = new Map(
  CONSTELLATION_FIGURES.map((c) => [c.abbr, c])
);

export const DSO_BY_ID: ReadonlyMap<string, DeepSkyObject> = new Map(
  DEEP_SKY_OBJECTS.map((d) => [d.id, d])
);

/** Compute the circular-mean sky centroid (RA, Dec) of a constellation from its stars. */
export function getConstellationCenter(figure: ConstellationFigure): {
  raDeg: number;
  decDeg: number;
} {
  let sumX = 0;
  let sumY = 0;
  let sumDec = 0;
  let count = 0;

  for (const starId of figure.starIds) {
    const st = STAR_BY_ID.get(starId);
    if (!st) continue;
    const rad = (st.raDeg * Math.PI) / 180;
    sumX += Math.cos(rad);
    sumY += Math.sin(rad);
    sumDec += st.decDeg;
    count++;
  }

  if (count === 0) {
    return { raDeg: figure.labelRaDeg, decDeg: figure.labelDecDeg };
  }

  const meanRa = (((Math.atan2(sumY, sumX) * 180) / Math.PI) % 360 + 360) % 360;
  return { raDeg: meanRa, decDeg: sumDec / count };
}

/**
 * Derive approximate effective temperature (Kelvin, Ballesteros 2012) and human-readable
 * spectral hue/class from a star's Johnson B-V color index.
 */
export function describeStarSpectral(bv: number): {
  tempK: number;
  spectralLabel: string;
} {
  const clamped = Math.max(-0.35, Math.min(2.0, bv));
  const rawTemp = 4600 * (1 / (0.92 * clamped + 1.7) + 1 / (0.92 * clamped + 0.62));
  const tempK = Math.round(rawTemp / 50) * 50;

  if (bv < -0.12) return { tempK, spectralLabel: "B-type · Blue-white" };
  if (bv < 0.15) return { tempK, spectralLabel: "A-type · White" };
  if (bv < 0.5) return { tempK, spectralLabel: "F-type · Yellow-white" };
  if (bv < 0.85) return { tempK, spectralLabel: "G-type · Golden" };
  if (bv < 1.35) return { tempK, spectralLabel: "K-type · Warm orange" };
  return { tempK, spectralLabel: "M-type · Red giant" };
}
