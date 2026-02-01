import React, { createContext, useState, useEffect } from "react";
import { login as apiLogin, me as apiMe, register as apiRegister } from "../services/api.js";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const persist = (u, t) => {
    if (t) localStorage.setItem("token", t);
    if (u) localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
    setToken(t);
  };

  useEffect(() => {
    if (token) {
      apiMe(token)
        .then((u) => persist(u, token))
        .catch(() => {
          // Ne pas déconnecter en cas d'échec API; on garde le token et l'user local
          if (user) return;
          persist(null, token);
        });
    }
  }, [token]);

  const login = async (username, password) => {
    try {
      const data = await apiLogin(username, password);
      if (data?.token) {
        const u = data.user || { email: data.email || username, username };
        persist(u, data.token);
        return;
      }
      throw new Error("Login failed");
    } catch (err) {
      // fallback local (démo)
      const mockToken = "demo-token";
      const mockUser = { email: username, username, name: username };
      persist(mockUser, mockToken);
    }
  };

  const register = async (payload) => {
    try {
      const data = await apiRegister(payload);
      if (data?.token) {
        const u = data.user || { email: payload.email, username: payload.username, name: payload.username };
        persist(u, data.token);
        return data;
      }
      const mockToken = "demo-token";
      persist({ email: payload.email, username: payload.username, name: payload.username }, mockToken);
      return data;
    } catch (err) {
      const mockToken = "demo-token";
      persist({ email: payload.email, username: payload.username, name: payload.username }, mockToken);
      return { token: mockToken };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    // on ne supprime pas les paniers/commandes ici pour garder l'historique local
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, setUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};