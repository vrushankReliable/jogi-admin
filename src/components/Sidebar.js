"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Stethoscope, Image, MessageCircle, Key, LogOut, BookOpen } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn"; // Will create this util next

const Sidebar = () => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const links = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Blogs", href: "/blogs", icon: FileText },
    { name: "Diseases", href: "/diseases", icon: Stethoscope },
    { name: "Banners", href: "/banners", icon: Image },
    { name: "FAQs", href: "/faqs", icon: MessageCircle },
    { name: "Books", href: "/books", icon: BookOpen },
    { name: "API Keys", href: "/api-keys", icon: Key },
  ];

  return (
    <div className="h-screen w-64 bg-[#0a2529] text-white flex flex-col fixed left-0 top-0 shadow-xl">
      <div className="p-8 text-2xl font-bold tracking-tight text-[#64B7A9]">
        Jogi Admin
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group font-medium",
                isActive 
                  ? "bg-primary text-white shadow-lg shadow-teal-900/20" 
                  : "text-gray-400 hover:bg-[#153a40] hover:text-white"
              )}
            >
              <Icon size={20} className={cn(isActive ? "text-white" : "text-gray-500 group-hover:text-white")} />
              {link.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-800/50">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full text-left font-medium text-red-400 hover:bg-red-950/30 rounded-lg transition-all duration-200"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
