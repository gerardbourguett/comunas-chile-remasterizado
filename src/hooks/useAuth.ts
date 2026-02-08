import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { User, Session, AuthError } from "@supabase/supabase-js";

interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;
}

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    loading: true,
    initialized: false,
  });

  // Fetch user profile
  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        // Get initial session
        const { data: { session } } = await supabase.auth.getSession();

        if (mounted) {
          if (session?.user) {
            const profile = await fetchProfile(session.user.id);
            setState({
              user: session.user,
              profile,
              session,
              loading: false,
              initialized: true,
            });
          } else {
            setState({
              user: null,
              profile: null,
              session: null,
              loading: false,
              initialized: true,
            });
          }
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        if (mounted) {
          setState({
            user: null,
            profile: null,
            session: null,
            loading: false,
            initialized: true,
          });
        }
      }
    };

    initAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (mounted) {
          if (session?.user) {
            const profile = await fetchProfile(session.user.id);
            setState({
              user: session.user,
              profile,
              session,
              loading: false,
              initialized: true,
            });
          } else {
            setState({
              user: null,
              profile: null,
              session: null,
              loading: false,
              initialized: true,
            });
          }
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Sign up with email and password
  const signUp = useCallback(
    async (email: string, password: string, username: string) => {
      try {
        setState((prev) => ({ ...prev, loading: true }));

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
            },
          },
        });

        if (error) throw error;

        return { data, error: null };
      } catch (error) {
        console.error("Sign up error:", error);
        return { data: null, error: error as AuthError };
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    },
    []
  );

  // Sign in with email and password
  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setState((prev) => ({ ...prev, loading: true }));

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error("Sign in error:", error);
      return { data: null, error: error as AuthError };
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true }));

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setState({
        user: null,
        profile: null,
        session: null,
        loading: false,
        initialized: true,
      });

      return { error: null };
    } catch (error) {
      console.error("Sign out error:", error);
      return { error: error as AuthError };
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(
    async (updates: { username?: string; avatar_url?: string | null }) => {
      if (!state.user) return { data: null, error: new Error("Not authenticated") };

      try {
        const { data, error } = await supabase
          .from("profiles")
          // @ts-expect-error - Supabase type inference limitation
          .update(updates)
          .eq("id", state.user.id)
          .select()
          .single();

        if (error) throw error;

        setState((prev) => ({
          ...prev,
          profile: data as Profile,
        }));

        return { data: data as Profile, error: null };
      } catch (error) {
        console.error("Update profile error:", error);
        return { data: null, error: error as Error };
      }
    },
    [state.user]
  );

  // Sign in with Google OAuth
  const signInWithGoogle = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true }));

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error("Google sign in error:", error);
      return { data: null, error: error as AuthError };
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  // Password reset request
  const resetPassword = useCallback(async (email: string) => {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error) {
      console.error("Password reset error:", error);
      return { data: null, error: error as AuthError };
    }
  }, []);

  return {
    user: state.user,
    profile: state.profile,
    session: state.session,
    loading: state.loading,
    initialized: state.initialized,
    isAuthenticated: !!state.user,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    updateProfile,
    resetPassword,
  };
};
