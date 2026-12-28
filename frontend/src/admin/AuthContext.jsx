import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentSession, signIn, signOut } from "./authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("idle");
  const [sessionError, setSessionError] = useState("");
  const pendingCheckRef = useRef(null);

  const verifySession = useCallback(async ({ force = false } = {}) => {
    if (!force && pendingCheckRef.current) {
      return pendingCheckRef.current;
    }

    setStatus((current) => (current === "authenticated" && !force ? current : "loading"));
    setSessionError("");

    const check = (async () => {
      try {
        const currentUser = await getCurrentSession();
        if (currentUser) {
          setUser(currentUser);
          setStatus("authenticated");
        } else {
          setUser(null);
          setStatus("unauthenticated");
        }
        return currentUser;
      } catch (error) {
        setUser(null);
        setSessionError(error.message || "Unable to reach the authentication server.");
        setStatus("unauthenticated");
        return null;
      } finally {
        pendingCheckRef.current = null;
      }
    })();

    pendingCheckRef.current = check;
    return check;
  }, []);

  const ensureSession = useCallback(() => {
    if (status === "idle") {
      return verifySession();
    }
    return pendingCheckRef.current ?? Promise.resolve(user);
  }, [status, user, verifySession]);

  const login = useCallback(async (credentials) => {
    setSessionError("");
    const authenticatedUser = await signIn(credentials);
    setUser(authenticatedUser);
    setStatus("authenticated");
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      setUser(null);
      setStatus("unauthenticated");
      setSessionError("");
      queryClient.removeQueries({ queryKey: ["contact-inbox"] });
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated" && Boolean(user),
      isChecking: status === "idle" || status === "loading",
      sessionError,
      ensureSession,
      refreshSession: () => verifySession({ force: true }),
      login,
      logout,
    }),
    [user, status, sessionError, ensureSession, verifySession, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}

