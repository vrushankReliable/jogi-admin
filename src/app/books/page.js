"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/services/api";
import { Trash2, Edit2, Upload, BookOpen, X, Plus, Image as ImageIcon } from "lucide-react";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formData, setFormData] = useState({ 
    title: "", 
    order: 0,
    isActive: true 
  });

  const fetchBooks = async () => {
    try {
      const { data } = await api.get("/admin/books/all");
      setBooks(data.data);
    } catch (error) { 
      console.error(error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchBooks(); 
  }, []);

  const handleEdit = (book) => {
    setEditingId(book._id);
    setFormData({
      title: book.title || "",
      order: book.order || 0,
      isActive: book.isActive ?? true
    });
    setPreviewUrl(`${process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')}/${book.image}`);
    setSelectedFile(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ title: "", order: 0, isActive: true });
    setSelectedFile(null);
    setPreviewUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title) return alert("Please add a title");
    if (!editingId && !selectedFile) return alert("Please select a cover image");

    try {
      setProcessing(true);
      let imagePath = null;

      if (selectedFile) {
        const data = new FormData();
        data.append("image", selectedFile);
        const uploadRes = await api.post("/admin/upload", data, { 
          headers: { "Content-Type": "multipart/form-data" } 
        });
        imagePath = uploadRes.data.data.filePath;
      }

      const payload = { ...formData };
      if (imagePath) payload.image = imagePath;

      if (editingId) {
        await api.put(`/admin/books/${editingId}`, payload);
        alert("Book updated successfully!");
      } else {
        await api.post("/admin/books", payload);
        alert("New book added successfully!");
      }
      resetForm();
      fetchBooks();
    } catch (err) {
      alert("Action failed: " + (err.response?.data?.error || err.message));
    } finally {
      setProcessing(false);
    }
  };

  const deleteBook = async (id) => {
    if(!confirm("Delete this book?")) return;
    try {
      await api.delete(`/admin/books/${id}`);
      fetchBooks();
    } catch (err) { 
      alert("Failed to delete: " + (err.response?.data?.error || err.message)); 
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Spreading Ayurveda (Books)</h1>
          <p className="text-gray-500 mt-1">Manage publications and awareness materials</p>
        </div>
        <button 
          onClick={resetForm}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-teal-100 hover:bg-primary/90 transition-all active:scale-95"
        >
          <Plus size={20} />
          Add New Publication
        </button>
      </div>

      {/* Form Card */}
      <div ref={formRef} className="bg-white p-8 rounded-2xl shadow-sm border border-teal-100 mb-8 overflow-hidden relative">
        <form onSubmit={handleSubmit} className="relative z-10 max-w-4xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {editingId ? <Edit2 className="text-primary" size={24} /> : <BookOpen className="text-primary" size={24} />}
                    {editingId ? "Edit Publication" : "Add New Publication"}
                </div>
                {(editingId || selectedFile) && (
                    <button type="button" onClick={resetForm} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X size={24} />
                    </button>
                )}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Book Title / Alt Text</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                            placeholder="e.g. Healthy Dincharya"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Display Order</label>
                            <input 
                                type="number" 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                value={formData.order}
                                onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 0})}
                            />
                        </div>
                        <div className="flex flex-col justify-end">
                             <div className="flex items-center gap-3 p-3 bg-teal-50 rounded-xl border border-teal-100/50">
                                <input 
                                    type="checkbox" 
                                    id="isActiveBook"
                                    checked={formData.isActive}
                                    onChange={e => setFormData({...formData, isActive: e.target.checked})}
                                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                                />
                                <label htmlFor="isActiveBook" className="text-sm font-bold text-teal-900">Active</label>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button 
                            type="submit"
                            disabled={processing}
                            className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg"
                        >
                            {processing ? "Processing..." : (editingId ? "Update Publication" : "Add Publication")}
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="block text-sm font-bold text-gray-700">Cover Graphic</label>
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="relative aspect-[3/4] group rounded-3xl border-2 border-dashed border-gray-200 hover:border-primary/50 transition-all flex flex-col items-center justify-center bg-gray-50 overflow-hidden cursor-pointer w-48 mx-auto"
                    >
                        {previewUrl ? (
                            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                <Upload size={32} />
                                <span className="text-[10px] font-black uppercase tracking-widest text-center px-4">Upload Cover</span>
                            </div>
                        )}
                        <input ref={fileInputRef} type="file" onChange={handleFileSelect} className="hidden" accept="image/*" />
                    </div>
                </div>
            </div>
        </form>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {books.map(book => (
          <div key={book._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group relative">
            <div className="aspect-[3/4] relative">
                <img 
                    src={`${process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')}/${book.image}`} 
                    alt={book.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" 
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button onClick={() => handleEdit(book)} className="bg-white text-primary p-2 rounded-full hover:scale-110 transition-transform"><Edit2 size={16} /></button>
                    <button onClick={() => deleteBook(book._id)} className="bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform"><Trash2 size={16} /></button>
                </div>
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                    <span className="bg-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">#{book.order}</span>
                    <span className={`w-2 h-2 rounded-full ${book.isActive ? 'bg-green-500' : 'bg-gray-400'} border border-white shadow-sm`}></span>
                </div>
            </div>
            <div className="p-3">
                <p className="font-bold text-xs text-gray-900 truncate">{book.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
