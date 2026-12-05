/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { clearSession, readSession, writeSession } from "../lib/session";

export const Authcontext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSession);

  const login = useCallback((u) => {
    writeSession(u);
    setUser(u);
  }, []);
  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  // The API client fires this when the server rejects our token
  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.info("Your session has expired. Please sign in again.");
    };
    window.addEventListener("nm:auth-expired", onExpired);
    return () => window.removeEventListener("nm:auth-expired", onExpired);
  }, [logout]);

  const value = useMemo(() => ({ user, login, logout, isAdmin: user?.role === "admin" }), [user, login, logout]);
  return <Authcontext.Provider value={value}>{children}</Authcontext.Provider>;
};

export const useAuth = () => useContext(Authcontext);
