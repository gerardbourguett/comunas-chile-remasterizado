export interface Comuna {
  code: string;
  tipo: string;
  nombre: string;
  lat: number;
  lng: number;
  url: string;
  relacion: number;
  poblacion?: number;
  superficie?: number;
  regionShow?: string;
  provinciaShow?: string;
  idh?: string;
}

export interface Guess {
  comuna: Comuna;
  distance: number;
  direction: string;
  percent: number;
  temperature: string;
  checks: {
    region: boolean;
    province: boolean;
    population: "higher" | "lower" | "equal";
    idh: boolean;
    capital: boolean;
  };
  showDirection: boolean;
}

export interface Hint {
  type: "region" | "province" | "letter";
  label: string;
  value: string;
}

export type TimelineEntry =
  | { kind: "guess"; data: Guess }
  | { kind: "hint"; data: Hint };

export type GameStatus = "playing" | "won" | "lost";
