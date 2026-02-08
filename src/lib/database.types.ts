export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      user_stats: {
        Row: {
          id: string;
          user_id: string;
          games_played: number;
          games_won: number;
          current_streak: number;
          max_streak: number;
          guess_distribution: Json;
          last_played_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          games_played?: number;
          games_won?: number;
          current_streak?: number;
          max_streak?: number;
          guess_distribution?: Json;
          last_played_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          games_played?: number;
          games_won?: number;
          current_streak?: number;
          max_streak?: number;
          guess_distribution?: Json;
          last_played_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      leaderboard: {
        Row: {
          id: string;
          user_id: string;
          username: string;
          avatar_url: string | null;
          current_streak: number;
          max_streak: number;
          games_won: number;
          games_played: number;
          win_percentage: number;
          rank: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          username: string;
          avatar_url?: string | null;
          current_streak?: number;
          max_streak?: number;
          games_won?: number;
          games_played?: number;
          win_percentage?: number;
          rank?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string;
          avatar_url?: string | null;
          current_streak?: number;
          max_streak?: number;
          games_won?: number;
          games_played?: number;
          win_percentage?: number;
          rank?: number;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          username: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      comunas: {
        Row: {
          code: string;
          tipo: string;
          nombre: string;
          lat: number;
          lng: number;
          url: string;
          relacion: number;
          poblacion: number | null;
          superficie: number | null;
          region_show: string | null;
          provincia_show: string | null;
          idh: string | null;
          personaje: string | null;
          hecho: string | null;
          dato_curioso: string | null;
          created_at: string;
        };
        Insert: {
          code: string;
          tipo: string;
          nombre: string;
          lat: number;
          lng: number;
          url: string;
          relacion: number;
          poblacion?: number | null;
          superficie?: number | null;
          region_show?: string | null;
          provincia_show?: string | null;
          idh?: string | null;
          personaje?: string | null;
          hecho?: string | null;
          dato_curioso?: string | null;
          created_at?: string;
        };
        Update: {
          code?: string;
          tipo?: string;
          nombre?: string;
          lat?: number;
          lng?: number;
          url?: string;
          relacion?: number;
          poblacion?: number | null;
          superficie?: number | null;
          region_show?: string | null;
          provincia_show?: string | null;
          idh?: string | null;
          personaje?: string | null;
          hecho?: string | null;
          dato_curioso?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
