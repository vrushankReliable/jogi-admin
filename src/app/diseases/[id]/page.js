"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function EditDiseasePage({ params }) {
  const router = useRouter();
  const [diseaseId, setDiseaseId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    summary: "",
    symptoms: "",
    causes: "",
    ayurvedic_treatment: "",
    isPublished: true,
    image: "",
    conditions: ""
  });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDisease = async () => {
      try {
        // Handle params potentially being a promise in newer Next.js versions
        const resolvedParams = params instanceof Promise ? await params : params;
        const did = resolvedParams?.id;
        
        if (!did) return;
        setDiseaseId(did);

        const { data } = await api.get(`/admin/diseases/${did}`);
        const d = data.data;
        if (!d) throw new Error("No data found");

        setFormData({
            name: d.name || "",
            summary: d.summary || "",
            symptoms: (d.symptoms || []).join(", "),
            causes: (d.causes || []).join(", "),
            ayurvedic_treatment: d.ayurvedic_treatment || "",
            isPublished: d.isPublished ?? true,
            image: d.image || "",
            conditions: (d.conditions || []).join(", ")
        });
      } catch (err) {
        console.error("Fetch Disease Error:", err);
        alert("Failed to fetch: " + (err.response?.data?.error || err.message));
        router.push("/diseases");
      } finally {
        setLoading(false);
      }
    };
    fetchDisease();
  }, [params, router]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("image", file);
    setUploading(true);
    try {
      const res = await api.post("/admin/upload", data, { headers: { "Content-Type": "multipart/form-data" } });
      setFormData(prev => ({ ...prev, image: res.data.data.filePath }));
    } catch (err) { alert("Upload failed"); } finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formattedData = {
          ...formData,
          symptoms: formData.symptoms.split(",").map(s => s.trim()).filter(s => s),
          causes: formData.causes.split(",").map(c => c.trim()).filter(c => c),
          conditions: formData.conditions.split(",").map(c => c.trim()).filter(c => c)
      };
      await api.put(`/admin/diseases/${diseaseId}`, formattedData);
      router.push("/diseases");
    } catch (err) {
      alert("Failed to update");
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/diseases" className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-2 w-fit font-medium">
        <ArrowLeft size={18} />
        Back to Diseases
      </Link>
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Edit Disease Info</h1>
          <p className="text-gray-500 mt-1">Keep the medical information accurate and up to date</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Disease Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hypertension"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-lg font-semibold"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Condition Summary</label>
                  <textarea
                    required
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all leading-relaxed"
                    value={formData.summary}
                    onChange={e => setFormData({ ...formData, summary: e.target.value })}
                  ></textarea>
                </div>

                <div className="grid grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Symptoms</label>
                        <textarea 
                            rows="4" 
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm" 
                            value={formData.symptoms} 
                            onChange={e => setFormData({ ...formData, symptoms: e.target.value })}
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Conditions/Treatments</label>
                        <textarea 
                            rows="4" 
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm font-mono border-teal-100 bg-teal-50/10" 
                            placeholder="Specific conditions treated... (e.g. Hair Loss, Dandruff)"
                            value={formData.conditions} 
                            onChange={e => setFormData({ ...formData, conditions: e.target.value })}
                        ></textarea>
                        <p className="mt-1 text-[10px] text-teal-600 font-medium">These show as checkboxes on the website</p>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Common Causes</label>
                        <textarea 
                            rows="4" 
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm" 
                            value={formData.causes} 
                            onChange={e => setFormData({ ...formData, causes: e.target.value })}
                        ></textarea>
                    </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Ayurvedic Treatment Details</label>
                  <textarea
                    rows="6"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all leading-relaxed"
                    value={formData.ayurvedic_treatment}
                    onChange={e => setFormData({ ...formData, ayurvedic_treatment: e.target.value })}
                  ></textarea>
                </div>
            </div>
        </div>

        {/* Sidebar settings */}
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Cover Image</label>
                  <div className="relative group overflow-hidden rounded-2xl border-2 border-dashed border-gray-200 hover:border-teal-400 transition-all aspect-video flex flex-col items-center justify-center bg-gray-50">
                    {formData.image ? (
                        <div className="absolute inset-0">
                            <img src={`${process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')}/${formData.image}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs font-bold bg-teal-600 px-3 py-1 rounded-full">Change Image</span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-gray-400">
                             <img src="/placeholder-img.svg" alt="" className="w-10 opacity-20" />
                            <span className="text-xs font-bold uppercase tracking-widest">Add Photo</span>
                        </div>
                    )}
                    <input 
                        type="file" 
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-3 p-3 bg-teal-50 rounded-xl border border-teal-100/50">
                        <input 
                            type="checkbox" 
                            id="isPublished"
                            checked={formData.isPublished}
                            onChange={e => setFormData({...formData, isPublished: e.target.checked})}
                            className="w-4 h-4 text-primary rounded focus:ring-primary accent-primary"
                        />
                        <label htmlFor="isPublished" className="text-sm font-bold text-teal-900">Live on Site</label>
                    </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || uploading}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-[#2d585f] transition-all shadow-lg shadow-teal-900/10 disabled:opacity-50 active:scale-[0.98]"
                >
                  {loading ? "Updating..." : "Update Disease Info"}
                </button>
            </div>
        </div>
      </form>
    </div>
  );
}
