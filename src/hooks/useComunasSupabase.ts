import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import type { Comuna } from "../types";

interface SupabaseComuna {
  code: string;
  tipo: string;
  nombre: string;
  lat: number;
  lng: number;
  url: string;
  relacion: number;
  poblacion?: number;
  superficie?: number;
  region_show?: string;
  provincia_show?: string;
  idh?: string;
  personaje?: string;
  hecho?: string;
  dato_curioso?: string;
}

export const useComunasSupabase = (): {
  comunas: Comuna[];
  loading: boolean;
  source: "supabase" | "local";
} => {
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"supabase" | "local">("local");

  useEffect(() => {
    let isMounted = true;

    const fetchComunas = async () => {
      try {
        // Try Supabase first with timeout
        const fetchPromise = supabase
          .from("comunas")
          .select("*")
          .order("code", { ascending: true });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Supabase request timeout after 5s')), 5000)
        );

        const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

        if (error) {
          console.warn("Supabase fetch failed, falling back to local JSON:", error.message);
          throw error;
        }

        if (data && isMounted) {
          // Map snake_case to camelCase
          const mappedComunas: Comuna[] = data.map((item: SupabaseComuna) => ({
            code: item.code,
            tipo: item.tipo,
            nombre: item.nombre,
            lat: item.lat,
            lng: item.lng,
            url: item.url,
            relacion: item.relacion,
            poblacion: item.poblacion,
            superficie: item.superficie,
            regionShow: item.region_show,
            provinciaShow: item.provincia_show,
            idh: item.idh,
            personaje: item.personaje,
            hecho: item.hecho,
            dato_curioso: item.dato_curioso,
          }));

          setComunas(mappedComunas);
          setSource("supabase");
          setLoading(false);
          console.log(`Loaded ${mappedComunas.length} comunas from Supabase`);
        }
      } catch (supabaseError) {
        // Fallback to local JSON
        try {
          const response = await fetch("/data/comunas.json");

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const localData: Comuna[] = await response.json();

          if (isMounted) {
            setComunas(localData);
            setSource("local");
            setLoading(false);
            console.log(`Loaded ${localData.length} comunas from local JSON (fallback)`);
          }
        } catch (localError) {
          console.error("Failed to load comunas from both sources:", {
            supabase: supabaseError,
            local: localError,
          });

          if (isMounted) {
            setLoading(false);
          }
        }
      }
    };

    fetchComunas();

    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - fetch only once on mount

  return { comunas, loading, source };
};
