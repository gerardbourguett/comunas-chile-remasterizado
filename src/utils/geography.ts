import type { Comuna } from "../types";

export const getDistance = (from: Comuna, to: Comuna): number => {
  const R = 6371;
  const dLat = deg2rad(to.lat - from.lat);
  const dLon = deg2rad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(from.lat)) *
      Math.cos(deg2rad(to.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d);
};

export const getBearing = (from: Comuna, to: Comuna): number => {
  const startLat = deg2rad(from.lat);
  const startLng = deg2rad(from.lng);
  const destLat = deg2rad(to.lat);
  const destLng = deg2rad(to.lng);

  const y = Math.sin(destLng - startLng) * Math.cos(destLat);
  const x =
    Math.cos(startLat) * Math.sin(destLat) -
    Math.sin(startLat) * Math.cos(destLat) * Math.cos(destLng - startLng);
  const brng = Math.atan2(y, x);
  const brngDeg = rad2deg(brng);
  return (brngDeg + 360) % 360;
};

export const getDirectionLabel = (bearing: number): string => {
  if (bearing >= 337.5 || bearing < 22.5) return "N";
  if (bearing >= 22.5 && bearing < 67.5) return "NE";
  if (bearing >= 67.5 && bearing < 112.5) return "E";
  if (bearing >= 112.5 && bearing < 157.5) return "SE";
  if (bearing >= 157.5 && bearing < 202.5) return "S";
  if (bearing >= 202.5 && bearing < 247.5) return "SO";
  if (bearing >= 247.5 && bearing < 292.5) return "O";
  if (bearing >= 292.5 && bearing < 337.5) return "NO";
  return "";
};

// Deprecated in favor of Thermometer
export const getProximityPercent = (distance: number): number => {
  const scale = 3000;
  const p = 100 - (distance / scale) * 100;
  return Math.max(0, Math.round(p));
};

export const getTemperature = (distance: number): string => {
  if (distance > 500) return "frozen";
  if (distance > 200) return "cold";
  if (distance > 80) return "warm";
  if (distance > 20) return "hot";
  return "burning";
};

// CUT Code Logic
export const parseCut = (code: string) => {
  const cleanCode = code.padStart(5, "0");
  const region = cleanCode.substring(0, 2);
  const province = cleanCode.substring(2, 3);
  const comuna = cleanCode.substring(3, 5);
  return { region, province, comuna };
};

export const isCapital = (code: string): boolean => {
  const { comuna } = parseCut(code);
  return comuna === "01";
};

// Zona Geografica from region code
export const getZona = (code: string): string => {
  const region = parseCut(code).region;
  switch (region) {
    case "15": case "01": case "02":
      return "Norte Grande";
    case "03": case "04":
      return "Norte Chico";
    case "05": case "13": case "06":
      return "Zona Central";
    case "07": case "16": case "08":
      return "Centro-Sur";
    case "09": case "14": case "10":
      return "Sur";
    case "11": case "12":
      return "Austral";
    default:
      return "Desconocida";
  }
};

// Population density (hab/km²)
export const getDensity = (comuna: Comuna): number => {
  if (!comuna.poblacion || !comuna.superficie || comuna.superficie === 0) return 0;
  return comuna.poblacion / comuna.superficie;
};

export const getDensityLevel = (comuna: Comuna): string => {
  const d = getDensity(comuna);
  if (d >= 500) return "Muy alta";
  if (d >= 50) return "Alta";
  if (d >= 10) return "Media";
  return "Baja";
};

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

function rad2deg(rad: number) {
  return rad * (180 / Math.PI);
}
