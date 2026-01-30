"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/services/api";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchBlogs = async () => {
    try {
      const { data } = await api.get("/admin/blogs/all");
      setBlogs(data.data);
    } catch (error) {
      console.error(error);
      // alert("Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  const deleteBlog = async (id) => {
      if(!confirm("Are you sure?")) return;
      try {
          await api.delete(`/admin/blogs/${id}`);
          fetchBlogs();
      } catch (error) {
          alert("Failed to delete");
      }
  }

  useEffect(() => {
    fetchBlogs();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blogs</h1>
          <p className="text-gray-500 mt-1">Manage your website's blog posts</p>
        </div>
        <Link 
          href="/blogs/create" 
          className="bg-primary text-white px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-[#2d585f] transition-all shadow-sm"
        >
          <Plus size={20} />
          Create New
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="p-4 font-semibold text-gray-900">Title</th>
              <th className="p-4 font-semibold text-gray-900">Slug</th>
              <th className="p-4 font-semibold text-gray-900">Date</th>
              <th className="p-4 font-semibold text-gray-900">Status</th>
              <th className="p-4 font-semibold text-gray-900 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((blog) => (
              <tr key={blog._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                <td className="p-4 font-medium text-gray-900">{blog.title}</td>
                <td className="p-4 text-gray-600 font-mono text-sm">{blog.slug}</td>
                <td className="p-4 text-gray-500 text-sm">
                    {new Date(blog.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${blog.isPublished ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {blog.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => router.push(`/blogs/${blog._id}`)}
                    className="text-primary hover:text-[#2d585f] p-1.5 hover:bg-teal-50 rounded-md transition-all mx-1"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => deleteBlog(blog._id)}
                    className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-md transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {blogs.length === 0 && (
                <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-500">No blogs found.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
