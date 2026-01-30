"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";

// Separate the content to use hooks
const LayoutContent = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const isAuthPage = pathname === "/login";

  useEffect(() => {
    if (!loading && !user && !isAuthPage) {
      router.push("/login");
    }
    if (!loading && user && isAuthPage) {
        router.push("/");
    }
  }, [user, loading, isAuthPage, router]);

  if (loading) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a2529] text-white">
            <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin mb-4"></div>
            <p className="text-teal-500 font-bold tracking-widest text-xs uppercase">Jogi Admin</p>
        </div>
    );
  }

  // If not logged in and not on auth page, don't render content (wait for redirect)
  if (!user && !isAuthPage) return null;

  return (
    <div className="flex bg-[#F8FAFB] min-h-screen font-montserrat">
      {!isAuthPage && <Sidebar />}
      <main className={!isAuthPage ? "flex-1 ml-64 p-12" : "w-full"}>
        {children}
      </main>
    </div>
  );
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <LayoutContent>{children}</LayoutContent>
        </AuthProvider>
      </body>
    </html>
  );
}
