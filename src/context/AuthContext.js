"use client";

import { createContext, useContext, useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // On mount: check if we have a token and fetch user data
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Set token in axios headers immediately
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.data);
    } catch (err) {
      localStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const { token, data } = res.data;
    localStorage.setItem("token", token);
    // Set token in axios headers immediately after login
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(data);
    return data;
  };

  const register = async (name, email, password, role = "student") => {
    const res = await api.post("/auth/register", {
      name,
      email,
      password,
      role,
    });
    const { token, data } = res.data;
    localStorage.setItem("token", token);
    // Set token in axios headers immediately after register
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, fetchUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for easy access in any component
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
