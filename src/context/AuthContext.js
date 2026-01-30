"use client";

import { createContext, useContext, useState, useEffect } from "react";
import api from "@/services/api";
import { useRouter, usePathname } from "next/navigation";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check if user is logged in
  const checkUser = async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.data);
    } catch (error) {
      setUser(null);
      // Only redirect if not on login page
      // if (pathname !== '/login') router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    setUser(data.user);
    router.push("/");
  };

  const logout = async () => {
    await api.get("/auth/logout");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
