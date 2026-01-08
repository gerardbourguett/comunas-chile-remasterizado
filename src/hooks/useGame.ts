import { useState, useEffect, useCallback } from "react";
import type { Comuna, Guess, GameStatus } from "../types";
import {
  getDistance,
  getBearing,
  getDirectionEmoji,
  getProximityPercent,
  parseCut,
  isCapital,
  getTemperature,
} from "../utils/geography";

export const useGame = () => {
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [target, setTarget] = useState<Comuna | null>(null);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/comunas.json")
      .then((res) => res.json())
      .then((data: Comuna[]) => {
        setComunas(data);
        const random = data[Math.floor(Math.random() * data.length)];
        setTarget(random);
        setLoading(false);
      })
      .catch((err) => console.error("Error loading comunas:", err));
  }, []);

  const addGuess = useCallback(
    (comuna: Comuna) => {
      if (!target || status !== "playing") return;

      if (comuna.code === target.code) {
        setStatus("won");
      }

      const distance = getDistance(comuna, target);
      const bearing = getBearing(comuna, target);
      const direction = getDirectionEmoji(bearing);
      const percent = getProximityPercent(distance);
      const temperature = getTemperature(distance);

      // 5 Checks Calculation
      const targetCut = parseCut(target.code);
      const guessCut = parseCut(comuna.code);

      const sameRegion = targetCut.region === guessCut.region;
      const sameProvince =
        sameRegion && targetCut.province === guessCut.province;

      // Population Check
      // We want to hint if User Guess has LOWER or HIGHER population than Target
      // or better: "The Target has [HIGHER/LOWER] population than your guess"
      // Let's settle on: "Target is X"
      let populationCheck: "higher" | "lower" | "equal" = "equal";
      const targetPop = target.poblacion || 0;
      const guessPop = comuna.poblacion || 0;

      if (targetPop > guessPop) populationCheck = "higher";
      else if (targetPop < guessPop) populationCheck = "lower";

      // IDH Check (Exact match of string level, e.g "Alto")
      const idhMatch = (comuna.idh || "").trim() === (target.idh || "").trim();

      // Capital Check (Match status)
      const guessIsCap = isCapital(comuna.code);
      const targetIsCap = isCapital(target.code);
      const capitalMatch = guessIsCap === targetIsCap;

      // Show Direction Rule: Only if Region AND Province match
      // Actually user said: "activate proper arrow if first three checks are correct"
      // Region (1), Province (2). Population (3) is harder to be "correct".
      // Interpreting as: Region and Province match = Show Arrow.
      const showDirection = sameRegion && sameProvince;

      const newGuess: Guess = {
        comuna,
        distance,
        direction,
        percent,
        temperature,
        checks: {
          region: sameRegion,
          province: sameProvince,
          population: populationCheck,
          idh: idhMatch,
          capital: capitalMatch,
        },
        showDirection,
      };

      setGuesses((prev) => [newGuess, ...prev]);
    },
    [target, status]
  );

  const restart = useCallback(() => {
    if (comunas.length > 0) {
      const random = comunas[Math.floor(Math.random() * comunas.length)];
      setTarget(random);
      setGuesses([]);
      setStatus("playing");
    }
  }, [comunas]);

  return {
    comunas,
    target,
    guesses,
    status,
    loading,
    addGuess,
    restart,
  };
};
