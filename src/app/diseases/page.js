"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/services/api";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DiseasesPage() {
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchDiseases = async () => {
    try {
      // Assuming public endpoint /api/v1/public/diseases lists all or I need an admin endpoint?
      // Public endpoint filters isPublished: true usually.
      // diseaseController.js getDiseases filters isPublished: true.
      // So I likely need to patch backend for Diseases just like Blogs.
      // I'll assume I need to patch it and use /admin/diseases/all.
      const { data } = await api.get("/admin/diseases/all");
      setDiseases(data.data);
    } catch (error) {
       // Only error usually if endpoint likely 404s until I patch it
       console.error("Fetch failed", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteDisease = async (id) => {
      if(!confirm("Are you sure?")) return;
      try {
          await api.delete(`/admin/diseases/${id}`);
          fetchDiseases();
      } catch (error) {
          alert("Failed to delete");
      }
  }

  useEffect(() => {
    fetchDiseases();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Diseases</h1>
          <p className="text-gray-500 mt-1">Manage disease information and treatments</p>
        </div>
        <Link 
          href="/diseases/create" 
          className="bg-primary text-white px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-[#2d585f] transition-all shadow-sm"
        >
          <Plus size={20} />
          Add Disease
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="p-4 font-semibold text-gray-900">Name</th>
              <th className="p-4 font-semibold text-gray-900">Slug</th>
              <th className="p-4 font-semibold text-gray-900">Status</th>
              <th className="p-4 font-semibold text-gray-900 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {diseases.map((d) => (
              <tr key={d._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-medium text-gray-900">{d.name}</td>
                <td className="p-4 text-gray-600 font-mono text-sm">{d.slug}</td>
                <td className="p-4 text-sm">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${d.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {d.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => router.push(`/diseases/${d._id}`)}
                    className="text-primary hover:text-[#2d585f] p-1.5 hover:bg-teal-50 rounded-md transition-all mx-1"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => deleteDisease(d._id)}
                    className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-md transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {diseases.length === 0 && (
                <tr>
                    <td colSpan="4" className="p-8 text-center text-gray-500">No diseases found.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
