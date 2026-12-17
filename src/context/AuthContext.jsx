
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check whether a user already has an active session.
    async function loadSession() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error("Session error:", error);
      }

      setUser(session?.user ?? null);
      setLoading(false);
    }

    loadSession();

    // Listen for sign-in, sign-out and session changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load the user's public profile from Supabase.
  useEffect(() => {
    async function loadProfile() {
      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, avatar_url, account_type")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Profile loading error:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
          userId: user.id,
        });

        setProfile(null);
        return;
      }

      setProfile(data);
    }

    loadProfile();
  }, [user]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  }

  const value = {
    user,
    profile,
    loading,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
