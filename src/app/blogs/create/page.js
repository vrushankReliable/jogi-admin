"use client";

import { useState } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";

export default function CreateBlogPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    tags: "",
    isPublished: false,
    image: "" // stores the path returned by server
  });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  // File Upload Handler
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const data = new FormData();
    data.append("image", file);
    
    setUploading(true);
    try {
      const res = await api.post("/admin/upload", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      // Backend returns { success: true, data: { filePath: '...' } }
      setFormData(prev => ({ ...prev, image: res.data.data.filePath }));
    } catch (err) {
      alert("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Split tags by comma
      const formattedData = {
          ...formData,
          tags: formData.tags.split(",").map(t => t.trim())
      };
      
      await api.post("/admin/blogs", formattedData);
      router.push("/blogs");
    } catch (err) {
      alert("Failed to create blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/blogs" className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-2 w-fit font-medium">
        <ArrowLeft size={18} />
        Back to Blogs
      </Link>
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Create New Blog</h1>
          <p className="text-gray-500 mt-1">Compose a new story for your audience</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Blog Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter a catchy title..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-lg font-semibold"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Summary</label>
                  <textarea
                    required
                    rows="3"
                    placeholder="What's this blog about? (Shown in previews)"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all leading-relaxed"
                    value={formData.summary}
                    onChange={e => setFormData({ ...formData, summary: e.target.value })}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Content (HTML Support)</label>
                  <textarea
                    required
                    rows="15"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all font-mono text-sm leading-relaxed"
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    placeholder="<p>Start writing your content here...</p>"
                  ></textarea>
                </div>
            </div>
        </div>

        {/* Sidebar Settings Area */}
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
                            <Upload size={32} />
                            <span className="text-xs font-bold uppercase tracking-widest">Upload Photo</span>
                        </div>
                    )}
                    <input 
                        type="file" 
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                  </div>
                  {uploading && <p className="text-[10px] text-teal-600 font-bold uppercase mt-2 tracking-widest animate-pulse">Uploading Image...</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tags</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all text-sm"
                    value={formData.tags}
                    onChange={e => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="Health, Yoga, Herbs"
                  />
                  <p className="text-[10px] text-gray-400 mt-1.5 font-medium italic">* Separated by commas</p>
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
                        <label htmlFor="isPublished" className="text-sm font-bold text-teal-900">Publish to Site</label>
                    </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || uploading}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-[#2d585f] transition-all shadow-lg shadow-teal-900/10 disabled:opacity-50 active:scale-[0.98]"
                >
                  {loading ? "Saving..." : "Save Blog Post"}
                </button>
            </div>
        </div>
      </form>
    </div>
  );
}
