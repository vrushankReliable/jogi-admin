"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";

export default function EditBlogPage({ params }) {
  const router = useRouter();
  const [blogId, setBlogId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    tags: "",
    isPublished: false,
    image: ""
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const resolvedParams = params instanceof Promise ? await params : params;
        const bid = resolvedParams?.id;
        if (!bid) return;
        setBlogId(bid);

        const { data } = await api.get(`/admin/blogs/${bid}`);
        const blog = data.data;
        if (!blog) throw new Error("Blog not found");

        setFormData({
            title: blog.title || "",
            summary: blog.summary || "",
            content: blog.content || "",
            tags: (blog.tags || []).join(", "),
            isPublished: blog.isPublished || false,
            image: blog.image || ""
        });
      } catch (err) {
        console.error("Fetch Blog Error:", err);
        alert("Failed to fetch blog: " + (err.response?.data?.error || err.message));
        router.push("/blogs");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id, params, router]);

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
      const formattedData = {
          ...formData,
          tags: formData.tags.split(",").map(t => t.trim())
      };
      
      await api.put(`/admin/blogs/${blogId}`, formattedData);
      router.push("/blogs");
    } catch (err) {
      alert("Failed to update blog");
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/blogs" className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-2 w-fit font-medium">
        <ArrowLeft size={18} />
        Back to Blogs
      </Link>
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Edit Blog Post</h1>
          <p className="text-gray-500 mt-1">Refine and update your content</p>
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
                    placeholder="Enter blog title..."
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
                  />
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
                  {loading ? "Updating..." : "Update Blog Post"}
                </button>
            </div>
        </div>
      </form>
    </div>
  );
}
