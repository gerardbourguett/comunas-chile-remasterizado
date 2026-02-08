import { useState, useEffect, useCallback, useMemo } from "react";
import type { Comuna, Guess, Hint, TimelineEntry, GameStatus } from "../types";
import {
  getDistance,
  getBearing,
  getDirectionLabel,
  getProximityPercent,
  parseCut,
  isCapital,
  getTemperature,
  getZona,
  getDensity,
} from "../utils/geography";
import { useComunasSupabase } from "./useComunasSupabase";

export const MAX_ATTEMPTS = 6;

export const useGame = () => {
  const { comunas, loading: loadingComunas } = useComunasSupabase();
  const [target, setTarget] = useState<Comuna | null>(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [loading, setLoading] = useState(true);

  // Calculate turns used (hints and far guesses can cost more than 1)
  const turnsUsed = timeline.reduce((acc, entry) => {
    if (entry.kind === "hint") return acc + entry.data.cost;
    return acc + entry.data.cost;
  }, 0);
  const attemptsRemaining = MAX_ATTEMPTS - turnsUsed;

  const guesses = useMemo(
    () =>
      timeline
        .filter((e): e is { kind: "guess"; data: Guess } => e.kind === "guess")
        .map((e) => e.data),
    [timeline]
  );

  useEffect(() => {
    if (!loadingComunas && comunas.length > 0) {
      if (!target) {
        const random = comunas[Math.floor(Math.random() * comunas.length)];
        setTarget(random);
      }
      setLoading(false);
    }
  }, [loadingComunas, comunas.length, target]);

  const addGuess = useCallback(
    (comuna: Comuna) => {
      if (!target || status !== "playing" || attemptsRemaining <= 0) return;

      const isWin = comuna.code === target.code;

      const distance = getDistance(comuna, target);
      const bearing = getBearing(comuna, target);
      const direction = getDirectionLabel(bearing);
      const percent = getProximityPercent(distance);
      const temperature = getTemperature(distance);

      const targetCut = parseCut(target.code);
      const guessCut = parseCut(comuna.code);

      const sameRegion = targetCut.region === guessCut.region;
      const sameProvince =
        sameRegion && targetCut.province === guessCut.province;

      let populationCheck: "higher" | "lower" | "equal" = "equal";
      const targetPop = target.poblacion || 0;
      const guessPop = comuna.poblacion || 0;

      if (targetPop > guessPop) populationCheck = "higher";
      else if (targetPop < guessPop) populationCheck = "lower";

      const targetDensity = getDensity(target);
      const guessDensity = getDensity(comuna);
      let densityCheck: "higher" | "lower" | "equal" = "equal";
      // Round to integers for comparison to avoid floating point noise
      if (Math.round(targetDensity) > Math.round(guessDensity)) densityCheck = "higher";
      else if (Math.round(targetDensity) < Math.round(guessDensity)) densityCheck = "lower";

      const guessIsCap = isCapital(comuna.code);
      const targetIsCap = isCapital(target.code);
      const capitalMatch = guessIsCap === targetIsCap;

      const showDirection = sameRegion && sameProvince;

      // Penalty: guesses > 1000 km away cost 2 turns
      const guessCost = distance > 1000 ? 2 : 1;

      const newGuess: Guess = {
        comuna,
        distance,
        direction,
        percent,
        temperature,
        cost: guessCost,
        checks: {
          region: sameRegion,
          province: sameProvince,
          population: populationCheck,
          density: densityCheck,
          capital: capitalMatch,
        },
        showDirection,
      };

      const entry: TimelineEntry = { kind: "guess", data: newGuess };
      setTimeline((prev) => [entry, ...prev]);

      const newTurnsUsed = turnsUsed + guessCost;
      if (isWin) {
        setStatus("won");
      } else if (newTurnsUsed >= MAX_ATTEMPTS) {
        setStatus("lost");
      }
    },
    [target, status, timeline.length, attemptsRemaining]
  );

  const useHint = useCallback(() => {
    if (!target || status !== "playing" || hintsUsed >= 3) return;

    let hint: Hint;
    let cost: number;

    if (hintsUsed === 0) {
      cost = 1;
      hint = {
        type: "zona",
        label: "Zona Geografica",
        value: getZona(target.code),
        cost,
      };
    } else if (hintsUsed === 1) {
      cost = 2;
      hint = {
        type: "region",
        label: "Region",
        value: target.regionShow || parseCut(target.code).region,
        cost,
      };
    } else {
      cost = 2;
      hint = {
        type: "province",
        label: "Provincia",
        value: target.provinciaShow || parseCut(target.code).province,
        cost,
      };
    }

    if (attemptsRemaining < cost) return;

    const entry: TimelineEntry = { kind: "hint", data: hint };

    setHintsUsed((prev) => prev + 1);
    setTimeline((prev) => [entry, ...prev]);

    const newTurnsUsed = turnsUsed + cost;
    if (newTurnsUsed >= MAX_ATTEMPTS) {
      setStatus("lost");
    }
  }, [target, status, hintsUsed, attemptsRemaining, turnsUsed]);

  const restart = useCallback(() => {
    if (comunas.length > 0) {
      const random = comunas[Math.floor(Math.random() * comunas.length)];
      setTarget(random);
      setTimeline([]);
      setHintsUsed(0);
      setStatus("playing");
    }
  }, [comunas]);

  return {
    comunas,
    target,
    guesses,
    timeline,
    status,
    loading,
    addGuess,
    useHint,
    hintsUsed,
    turnsUsed,
    attemptsRemaining,
    restart,
  };
};
