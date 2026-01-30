"use client";

import { useAuth } from "@/context/AuthContext";
import { FileText, Stethoscope, Image, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const { user } = useAuth();

  const statItems = [
    { name: "Total Blogs", icon: FileText, color: "bg-teal-50 text-teal-600", href: "/blogs" },
    { name: "Total Diseases", icon: Stethoscope, color: "bg-green-50 text-green-600", href: "/diseases" },
    { name: "Active Banners", icon: Image, color: "bg-blue-50 text-blue-600", href: "/banners" },
    { name: "Total FAQs", icon: MessageCircle, color: "bg-purple-50 text-purple-600", href: "/faqs" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, <span className="text-primary font-semibold">{user?.email}</span></p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map((stat) => (
          <Link href={stat.href} key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all active:scale-95">
            <div className={`p-3 rounded-xl ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <p className="text-xl font-bold text-gray-900">Manage</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            Quick Actions
        </h2>
        <div className="flex flex-wrap gap-4">
          <Link href="/blogs/create" className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-[#2d585f] shadow-sm transition-all shadow-teal-900/10">
            Create New Blog
          </Link>
          <Link href="/diseases/create" className="bg-teal-50 text-primary border border-teal-100 px-6 py-3 rounded-xl font-bold hover:bg-teal-100 transition-all">
            Add Disease
          </Link>
          <Link href="/api-keys" className="bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all border border-gray-200">
            Manage API Keys
          </Link>
        </div>
      </div>
    </div>
  );
}
