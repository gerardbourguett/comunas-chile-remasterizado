-- CHILELE Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 20)
);

-- User stats table
CREATE TABLE IF NOT EXISTS public.user_stats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  games_played INTEGER DEFAULT 0 NOT NULL,
  games_won INTEGER DEFAULT 0 NOT NULL,
  current_streak INTEGER DEFAULT 0 NOT NULL,
  max_streak INTEGER DEFAULT 0 NOT NULL,
  guess_distribution JSONB DEFAULT '{"1":0,"2":0,"3":0,"4":0,"5":0,"6":0}'::jsonb NOT NULL,
  last_played_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Leaderboard materialized view
CREATE MATERIALIZED VIEW IF NOT EXISTS public.leaderboard AS
SELECT
  p.id,
  p.username,
  p.avatar_url,
  COALESCE(s.current_streak, 0) as current_streak,
  COALESCE(s.max_streak, 0) as max_streak,
  COALESCE(s.games_won, 0) as games_won,
  COALESCE(s.games_played, 0) as games_played,
  CASE
    WHEN COALESCE(s.games_played, 0) > 0
    THEN ROUND((COALESCE(s.games_won, 0)::DECIMAL / s.games_played * 100), 2)
    ELSE 0
  END as win_percentage,
  ROW_NUMBER() OVER (
    ORDER BY
      COALESCE(s.current_streak, 0) DESC,
      COALESCE(s.max_streak, 0) DESC,
      COALESCE(s.games_won, 0) DESC
  ) as rank,
  COALESCE(s.updated_at, p.created_at) as updated_at
FROM public.profiles p
LEFT JOIN public.user_stats s ON p.id = s.user_id
WHERE COALESCE(s.games_played, 0) > 0
ORDER BY rank;

-- RPC function to refresh leaderboard (callable from client + used by trigger)
CREATE OR REPLACE FUNCTION public.refresh_leaderboard()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW public.leaderboard;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger wrapper for leaderboard refresh
CREATE OR REPLACE FUNCTION public.refresh_leaderboard_trigger_fn()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.refresh_leaderboard();
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to refresh leaderboard when stats change
DROP TRIGGER IF EXISTS refresh_leaderboard_trigger ON public.user_stats;
CREATE TRIGGER refresh_leaderboard_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.user_stats
FOR EACH STATEMENT
EXECUTE FUNCTION public.refresh_leaderboard_trigger_fn();

-- Function to handle new user registration (email + OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_username TEXT;
BEGIN
  -- Try to get username from: metadata > Google name > email prefix > random
  new_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    REPLACE(LEFT(COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''), 15), ' ', '_'),
    SPLIT_PART(NEW.email, '@', 1)
  );

  -- Ensure minimum length and uniqueness
  IF LENGTH(new_username) < 3 THEN
    new_username := 'explorador_' || substr(NEW.id::text, 1, 8);
  END IF;

  -- Handle duplicate usernames by appending random suffix
  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = new_username) THEN
    new_username := new_username || '_' || substr(NEW.id::text, 1, 4);
  END IF;

  -- Truncate to max 20 chars
  new_username := LEFT(new_username, 20);

  -- Create profile with Google avatar if available
  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (
    NEW.id,
    new_username,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture')
  );

  -- Create initial stats
  INSERT INTO public.user_stats (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_user_stats ON public.user_stats;
CREATE TRIGGER set_updated_at_user_stats
  BEFORE UPDATE ON public.user_stats
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- User stats policies
DROP POLICY IF EXISTS "Users can view own stats" ON public.user_stats;
CREATE POLICY "Users can view own stats"
  ON public.user_stats FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own stats" ON public.user_stats;
CREATE POLICY "Users can update own stats"
  ON public.user_stats FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own stats" ON public.user_stats;
CREATE POLICY "Users can insert own stats"
  ON public.user_stats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_stats_user_id ON public.user_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_stats_current_streak ON public.user_stats(current_streak DESC);
CREATE INDEX IF NOT EXISTS idx_user_stats_max_streak ON public.user_stats(max_streak DESC);

-- Initial refresh
REFRESH MATERIALIZED VIEW public.leaderboard;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.profiles TO anon, authenticated;
GRANT ALL ON public.user_stats TO anon, authenticated;
GRANT SELECT ON public.leaderboard TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_leaderboard() TO anon, authenticated;
