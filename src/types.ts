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
  personaje?: string;
  hecho?: string;
  dato_curioso?: string;
}

export interface Guess {
  comuna: Comuna;
  distance: number;
  direction: string;
  percent: number;
  temperature: string;
  cost: number;
  checks: {
    region: boolean;
    province: boolean;
    population: "higher" | "lower" | "equal";
    density: "higher" | "lower" | "equal";
    capital: boolean;
  };
  showDirection: boolean;
}

export interface Hint {
  type: "zona" | "region" | "province";
  label: string;
  value: string;
  cost: number;
}

export type TimelineEntry =
  | { kind: "guess"; data: Guess }
  | { kind: "hint"; data: Hint };

export type GameStatus = "playing" | "won" | "lost";
