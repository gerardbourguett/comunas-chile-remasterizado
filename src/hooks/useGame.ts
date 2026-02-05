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
} from "../utils/geography";

export const MAX_ATTEMPTS = 6;

export const useGame = () => {
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [target, setTarget] = useState<Comuna | null>(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [loading, setLoading] = useState(true);

  const attemptsRemaining = MAX_ATTEMPTS - timeline.length;

  const guesses = useMemo(
    () =>
      timeline
        .filter((e): e is { kind: "guess"; data: Guess } => e.kind === "guess")
        .map((e) => e.data),
    [timeline]
  );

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
      if (!target || status !== "playing" || attemptsRemaining <= 0) return;

      const isWin = comuna.code === target.code;
      const newLength = timeline.length + 1;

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

      const idhMatch = (comuna.idh || "").trim() === (target.idh || "").trim();

      const guessIsCap = isCapital(comuna.code);
      const targetIsCap = isCapital(target.code);
      const capitalMatch = guessIsCap === targetIsCap;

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

      const entry: TimelineEntry = { kind: "guess", data: newGuess };
      setTimeline((prev) => [entry, ...prev]);

      // Win takes priority even on the final (6th) attempt
      if (isWin) {
        setStatus("won");
      } else if (newLength >= MAX_ATTEMPTS) {
        setStatus("lost");
      }
    },
    [target, status, timeline.length, attemptsRemaining]
  );

  const useHint = useCallback(() => {
    if (!target || status !== "playing" || hintsUsed >= 3 || attemptsRemaining <= 0) return;

    let hint: Hint;

    if (hintsUsed === 0) {
      hint = {
        type: "region",
        label: "Region",
        value: target.regionShow || parseCut(target.code).region,
      };
    } else if (hintsUsed === 1) {
      hint = {
        type: "province",
        label: "Provincia",
        value: target.provinciaShow || parseCut(target.code).province,
      };
    } else {
      hint = {
        type: "letter",
        label: "Primera letra",
        value: target.nombre.charAt(0).toUpperCase(),
      };
    }

    const entry: TimelineEntry = { kind: "hint", data: hint };
    const newLength = timeline.length + 1;

    setHintsUsed((prev) => prev + 1);
    setTimeline((prev) => [entry, ...prev]);

    if (newLength >= MAX_ATTEMPTS) {
      setStatus("lost");
    }
  }, [target, status, hintsUsed, attemptsRemaining, timeline.length]);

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
    attemptsRemaining,
    restart,
  };
};
