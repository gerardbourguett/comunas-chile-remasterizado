import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./useAuth";

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: Record<number, number>; // key: number of guesses, value: count
  lastPlayedDate: string | null;
}

const STATS_KEY = "chilele-stats";

const getInitialStats = (): GameStats => ({
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  lastPlayedDate: null,
});

// LocalStorage helpers
const loadLocalStats = (): GameStats => {
  try {
    const stored = localStorage.getItem(STATS_KEY);
    if (!stored) return getInitialStats();
    return { ...getInitialStats(), ...JSON.parse(stored) };
  } catch {
    return getInitialStats();
  }
};

const saveLocalStats = (stats: GameStats) => {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error("Failed to save stats", e);
  }
};

export const useStats = () => {
  const { user, initialized: authInitialized } = useAuth();
  const [stats, setStats] = useState<GameStats>(getInitialStats);
  const [loading, setLoading] = useState(true);

  // Load stats from Supabase or localStorage
  const loadStats = useCallback(async () => {
    if (!authInitialized) return;

    setLoading(true);
    try {
      if (user) {
        // Load from Supabase
        const { data, error } = await supabase
          .from("user_stats")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (error && error.code !== "PGRST116") {
          // PGRST116 = no rows found
          console.error("Error loading stats:", error);
          setStats(loadLocalStats());
        } else if (data) {
          setStats({
            gamesPlayed: (data as any).games_played,
            gamesWon: (data as any).games_won,
            currentStreak: (data as any).current_streak,
            maxStreak: (data as any).max_streak,
            guessDistribution: (data as any).guess_distribution as Record<number, number>,
            lastPlayedDate: (data as any).last_played_date,
          });
        } else {
          // No stats yet, migrate from localStorage if exists
          const localStats = loadLocalStats();
          if (localStats.gamesPlayed > 0) {
            // Migrate to Supabase
            await supabase.from("user_stats").upsert({
              user_id: user.id,
              games_played: localStats.gamesPlayed,
              games_won: localStats.gamesWon,
              current_streak: localStats.currentStreak,
              max_streak: localStats.maxStreak,
              guess_distribution: localStats.guessDistribution as any,
              last_played_date: localStats.lastPlayedDate,
            } as any);
          }
          setStats(localStats);
        }
      } else {
        // Not authenticated, load from localStorage
        setStats(loadLocalStats());
      }
    } finally {
      setLoading(false);
    }
  }, [user, authInitialized]);

  // Load stats on mount and when auth changes
  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Save stats to appropriate storage
  const saveStats = useCallback(
    async (newStats: GameStats) => {
      if (user) {
        // Save to Supabase
        try {
          await supabase.from("user_stats").upsert({
            user_id: user.id,
            games_played: newStats.gamesPlayed,
            games_won: newStats.gamesWon,
            current_streak: newStats.currentStreak,
            max_streak: newStats.maxStreak,
            guess_distribution: newStats.guessDistribution as any,
            last_played_date: newStats.lastPlayedDate,
          } as any);
        } catch (error) {
          console.error("Failed to save stats to Supabase:", error);
          // Fallback to localStorage
          saveLocalStats(newStats);
        }
      } else {
        // Save to localStorage
        saveLocalStats(newStats);
      }
    },
    [user]
  );

  const recordWin = useCallback(
    async (guessCount: number) => {
      const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD format
      const isNewDay = stats.lastPlayedDate !== today;

      const newStats: GameStats = {
        ...stats,
        gamesPlayed: stats.gamesPlayed + 1,
        gamesWon: stats.gamesWon + 1,
        currentStreak: isNewDay ? stats.currentStreak + 1 : stats.currentStreak,
        maxStreak: Math.max(stats.maxStreak, isNewDay ? stats.currentStreak + 1 : stats.currentStreak),
        guessDistribution: {
          ...stats.guessDistribution,
          [guessCount]: (stats.guessDistribution[guessCount] || 0) + 1,
        },
        lastPlayedDate: today,
      };

      setStats(newStats);
      await saveStats(newStats);
    },
    [stats, saveStats]
  );

  const recordLoss = useCallback(async () => {
    const today = new Date().toISOString().split("T")[0];

    const newStats: GameStats = {
      ...stats,
      gamesPlayed: stats.gamesPlayed + 1,
      currentStreak: 0,
      lastPlayedDate: today,
    };

    setStats(newStats);
    await saveStats(newStats);
  }, [stats, saveStats]);

  const resetStats = useCallback(async () => {
    const initialStats = getInitialStats();
    setStats(initialStats);
    await saveStats(initialStats);
  }, [saveStats]);

  const winPercentage =
    stats.gamesPlayed > 0
      ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
      : 0;

  return {
    stats,
    recordWin,
    recordLoss,
    resetStats,
    winPercentage,
    loading,
  };
};
