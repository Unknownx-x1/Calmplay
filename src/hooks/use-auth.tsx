import React, { createContext, useContext, useState, useEffect } from "react";
import { db, UserRecord } from "@/lib/db";

interface AuthContextType {
  user: UserRecord | null;
  loading: boolean;
  register: (email: string, password: string, name: string) => void;
  login: (email: string, password: string) => void;
  loginGuest: () => void;
  logout: () => void;
  updateMood: (mood: string) => void;
  completeSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_KEY = "calmplay_active_session";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Load session on startup
  useEffect(() => {
    const activeEmail = localStorage.getItem(SESSION_KEY);
    if (activeEmail) {
      if (activeEmail === "guest") {
        setUser({
          email: "guest",
          name: "Guest Traveler",
          passwordHash: "",
          streak: 5,
          gardenSize: 8,
          sessionsCompleted: 12,
        });
      } else {
        // Load actual database record
        try {
          const accounts = localStorage.getItem("calmplay_db_accounts");
          if (accounts) {
            const parsed = JSON.parse(accounts);
            const userRecord = parsed[activeEmail.toLowerCase()];
            if (userRecord) {
              setUser(userRecord);
            }
          }
        } catch (e) {
          console.error("Failed to restore database session", e);
        }
      }
    }
    setLoading(false);
  }, []);

  const register = (email: string, password: string, name: string) => {
    const newUser = db.registerUser(email, password, name);
    setUser(newUser);
    localStorage.setItem(SESSION_KEY, newUser.email);
  };

  const login = (email: string, password: string) => {
    const verifiedUser = db.authenticateUser(email, password);
    setUser(verifiedUser);
    localStorage.setItem(SESSION_KEY, verifiedUser.email);
  };

  const loginGuest = () => {
    const guestUser: UserRecord = {
      email: "guest",
      name: "Guest Traveler",
      passwordHash: "",
      streak: 5,
      gardenSize: 8,
      sessionsCompleted: 12,
    };
    setUser(guestUser);
    localStorage.setItem(SESSION_KEY, "guest");
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  const updateMood = (mood: string) => {
    if (!user) return;
    
    const updated = { ...user, currentMood: mood };
    setUser(updated);

    if (user.email !== "guest") {
      db.saveUserProfile(user.email, { currentMood: mood });
    }
  };

  const completeSession = () => {
    if (!user) return;

    const newSessions = user.sessionsCompleted + 1;
    const newGarden = user.gardenSize + 1;

    const updated = {
      ...user,
      sessionsCompleted: newSessions,
      gardenSize: newGarden,
    };
    setUser(updated);

    if (user.email !== "guest") {
      db.saveUserProfile(user.email, {
        sessionsCompleted: newSessions,
        gardenSize: newGarden,
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        loginGuest,
        logout,
        updateMood,
        completeSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
