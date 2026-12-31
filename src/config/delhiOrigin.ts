export const DELHI_ORIGIN = {
  lat: 28.6315,
  lon: 77.2167,
  elev: 216.0,
  earthRadius: 6378137.0,
  chunkSize: 500,
} as const;

export function latLonToENU(lon: number, lat: number): [number, number] {
  const lat0 = (DELHI_ORIGIN.lat * Math.PI) / 180;
  const dLon = ((lon - DELHI_ORIGIN.lon) * Math.PI) / 180;
  const dLat = ((lat - DELHI_ORIGIN.lat) * Math.PI) / 180;
  return [
    DELHI_ORIGIN.earthRadius * dLon * Math.cos(lat0),
    -DELHI_ORIGIN.earthRadius * dLat,
  ];
}

export function enuToLatLon(x: number, z: number): [number, number] {
  const lat0 = (DELHI_ORIGIN.lat * Math.PI) / 180;
  const lon =
    DELHI_ORIGIN.lon +
    ((x / (DELHI_ORIGIN.earthRadius * Math.cos(lat0))) * 180) / Math.PI;
  const lat = DELHI_ORIGIN.lat - ((z / DELHI_ORIGIN.earthRadius) * 180) / Math.PI;
  return [lon, lat];
}

export interface HeroLandmarkSpec {
  id: string;
  name: string;
  hindi: string;
  subtitle: string;
  url: string;
  lon: number;
  lat: number;
  y: number;
  rotY: number;
  type: "glb" | "splat";
  dropOffset: [number, number]; // Safe street spawn offset from landmark center
  heading: number; // Initial bike heading (radians)
}

export const HERO_LANDMARKS: readonly HeroLandmarkSpec[] = [
  {
    id: "cp_central_flag",
    name: "Connaught Place",
    hindi: "कनॉट प्लेस",
    subtitle: "Inner Circle Georgian Colonnades & Central Park",
    url: "./landmarks/cp_colonnade.glb",
    lon: 77.2167,
    lat: 28.6315,
    y: 0,
    rotY: 0.0,
    type: "glb",
    dropOffset: [0, 128],
    heading: -Math.PI / 2,
  },
  {
    id: "india_gate",
    name: "India Gate",
    hindi: "इंडिया गेट",
    subtitle: "Kartavya Path Ceremonial Vista & C-Hexagon",
    url: "./landmarks/india_gate.glb",
    lon: 77.2295,
    lat: 28.6129,
    y: 0,
    rotY: 0.0,
    type: "glb",
    dropOffset: [-150, 0],
    heading: -Math.PI / 2,
  },
  {
    id: "red_fort",
    name: "Red Fort",
    hindi: "लाल क़िला",
    subtitle: "Chandni Chowk & Lahori Gate Ramparts",
    url: "./landmarks/red_fort_lahori.spz",
    lon: 77.241,
    lat: 28.6562,
    y: 0,
    rotY: Math.PI / 2,
    type: "splat",
    dropOffset: [-260, 0],
    heading: -Math.PI / 2,
  },
  {
    id: "khan_market",
    name: "Khan Market",
    hindi: "ख़ान मार्केट",
    subtitle: "Iconic U-Shaped Courtyard & Lutyens Fringe",
    url: "./landmarks/khan_market.glb",
    lon: 77.2273,
    lat: 28.6001,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [-110, 0],
    heading: Math.PI,
  },
  {
    id: "lodhi_garden",
    name: "Lodhi Garden",
    hindi: "लोधी गार्डन",
    subtitle: "Heritage Lake Sanctuary & Stone Domes",
    url: "./landmarks/lodhi_garden.glb",
    lon: 77.2197,
    lat: 28.5931,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [0, -160],
    heading: Math.PI,
  },
  {
    id: "humayuns_tomb",
    name: "Humayun's Tomb",
    hindi: "हुमायूँ का मक़बरा",
    subtitle: "Charbagh Gardens & Marble Double Dome",
    url: "./landmarks/humayuns_tomb.spz",
    lon: 77.2507,
    lat: 28.5933,
    y: 0,
    rotY: 0,
    type: "splat",
    dropOffset: [-270, 0],
    heading: -Math.PI / 2,
  },
  {
    id: "qutub_minar",
    name: "Qutub Minar",
    hindi: "क़ुतुब मीनार",
    subtitle: "72.5m Fluted Red Sandstone Minaret",
    url: "./landmarks/qutub_minar.spz",
    lon: 77.1855,
    lat: 28.5245,
    y: 0,
    rotY: 0,
    type: "splat",
    dropOffset: [0, -180],
    heading: Math.PI,
  },
  {
    id: "lotus_temple",
    name: "Lotus Temple",
    hindi: "लोटस टेम्पल",
    subtitle: "27 White Marble Petals & Reflecting Pools",
    url: "./landmarks/lotus_temple.glb",
    lon: 77.2588,
    lat: 28.5535,
    y: 0,
    rotY: 0.52,
    type: "glb",
    dropOffset: [0, -190],
    heading: Math.PI,
  },
  {
    id: "cyber_hub",
    name: "DLF CyberHub",
    hindi: "साइबर हब",
    subtitle: "Gurugram Glass Towers & Rapid Metro Loop",
    url: "./landmarks/cyberhub.glb",
    lon: 77.0895,
    lat: 28.495,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [-220, 0],
    heading: -Math.PI / 2,
  },
  {
    id: "sansad_bhavan",
    name: "Sansad Bhavan",
    hindi: "संसद भवन",
    subtitle: "Circular Sandstone Colonnade (Old Parliament)",
    url: "./landmarks/sansad_bhavan.glb",
    lon: 77.2081,
    lat: 28.6172,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [195, 0],
    heading: Math.PI / 2,
  },
  {
    id: "jama_masjid",
    name: "Jama Masjid",
    hindi: "जामा मस्जिद",
    subtitle: "Three Marble Domes & Twin Red Sandstone Minarets",
    url: "./landmarks/jama_masjid.glb",
    lon: 77.2334,
    lat: 28.6507,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [-118, 0],
    heading: -Math.PI / 2,
  },
  {
    id: "akshardham",
    name: "Akshardham Temple",
    hindi: "अक्षरधाम मंदिर",
    subtitle: "Yamuna Bank Carved Sandstone Shikhara & Pools",
    url: "./landmarks/akshardham.glb",
    lon: 77.2773,
    lat: 28.6127,
    y: 0,
    rotY: 0,
    type: "glb",
    dropOffset: [-175, 0],
    heading: -Math.PI / 2,
  },
] as const;

export const ZONE_NAMES: Record<number, { en: string; hi: string }> = {
  0: { en: "New Delhi", hi: "नई दिल्ली" },
  1: { en: "Connaught Place", hi: "कनॉट प्लेस" },
  2: { en: "Lutyens' Delhi", hi: "लुटियंस दिल्ली" },
  3: { en: "Old Delhi · Chandni Chowk", hi: "पुरानी दिल्ली" },
  4: { en: "DLF CyberHub · Gurugram", hi: "साइबर हब गुरुग्राम" },
  5: { en: "Barakhamba District", hi: "बाराखम्बा रोड" },
};
