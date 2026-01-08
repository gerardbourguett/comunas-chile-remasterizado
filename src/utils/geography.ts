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

export const getDirectionEmoji = (bearing: number): string => {
  if (bearing >= 337.5 || bearing < 22.5) return "⬆️";
  if (bearing >= 22.5 && bearing < 67.5) return "↗️";
  if (bearing >= 67.5 && bearing < 112.5) return "➡️";
  if (bearing >= 112.5 && bearing < 157.5) return "↘️";
  if (bearing >= 157.5 && bearing < 202.5) return "⬇️";
  if (bearing >= 202.5 && bearing < 247.5) return "↙️";
  if (bearing >= 247.5 && bearing < 292.5) return "⬅️";
  if (bearing >= 292.5 && bearing < 337.5) return "↖️";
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

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

function rad2deg(rad: number) {
  return rad * (180 / Math.PI);
}
