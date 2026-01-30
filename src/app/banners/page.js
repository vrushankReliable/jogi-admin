"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/services/api";
import { Trash2, Edit2, Upload, LayoutGrid, Monitor, HelpCircle, X, Plus, Image as ImageIcon } from "lucide-react";

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const uploadFormRef = useRef(null);
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formData, setFormData] = useState({ 
    type: "main",
    title: "", 
    label: "",
    description: "",
    link: "",
    alt: "",
    order: 0 
  });

  const fetchBanners = async () => {
    try {
      const { data } = await api.get("/admin/banners/all");
      setBanners(data.data);
    } catch (error) { 
      console.error(error); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchBanners(); 
  }, []);

  const handleEdit = (banner) => {
    setEditingId(banner._id);
    setFormData({
      type: banner.type || "main",
      title: banner.title || "",
      label: banner.label || "",
      description: banner.description || "",
      link: banner.link || "",
      alt: banner.alt || "",
      order: banner.order || 0
    });
    setPreviewUrl(`${process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')}/${banner.image}`);
    setSelectedFile(null);
    uploadFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ 
      type: "main",
      title: "", 
      label: "",
      description: "",
      link: "",
      alt: "",
      order: 0 
    });
    setSelectedFile(null);
    setPreviewUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.type !== 'main' && !formData.title) return alert("Please add a title");
    if (!editingId && !selectedFile) return alert("Please select a banner image");

    try {
      setProcessing(true);
      
      let imagePath = null;

      // 1. Upload file if selected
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
        // Update
        await api.put(`/admin/banners/${editingId}`, payload);
        alert("Banner updated successfully!");
      } else {
        // Create
        await api.post("/admin/banners", payload);
        alert("New banner created successfully!");
      }
      
      cancelEdit();
      fetchBanners();
    } catch (err) {
      alert("Action failed: " + (err.response?.data?.error || err.message));
    } finally {
      setProcessing(false);
    }
  };

  const deleteBanner = async (id) => {
    if(!confirm("Delete banner?")) return;
    try {
      await api.delete(`/admin/banners/${id}`);
      fetchBanners();
    } catch (err) { 
      alert("Failed to delete: " + (err.response?.data?.error || err.message)); 
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'main': return <Monitor size={16} />;
      case 'mini': return <LayoutGrid size={16} />;
      case 'why_jogi': return <HelpCircle size={16} />;
      default: return null;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'main': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'mini': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'why_jogi': return 'bg-teal-50 text-teal-600 border-teal-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight font-montserrat">Banners</h1>
          <p className="text-gray-500 mt-1">Manage promotional banners and sliders</p>
        </div>
        <button 
          onClick={() => {
            cancelEdit();
            uploadFormRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-teal-100 hover:bg-primary/90 transition-all active:scale-95"
        >
          <Plus size={20} />
          Add New Banner
        </button>
      </div>

      {/* Form Section */}
      <div ref={uploadFormRef} className="bg-white p-8 rounded-2xl shadow-sm border border-teal-100 mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            {editingId ? <Edit2 size={160} className="text-primary" /> : <Upload size={160} className="text-primary" />}
        </div>
        
        <form onSubmit={handleSubmit} className="relative z-10">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {editingId ? <Edit2 className="text-primary" size={24} /> : <Upload className="text-primary" size={24} />}
                    {editingId ? "Edit Banner Details" : "Upload New Banner"}
                </div>
                {(editingId || selectedFile) && (
                    <button type="button" onClick={cancelEdit} className="text-gray-400 hover:text-red-500 transition-colors">
                        <X size={24} />
                    </button>
                )}
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Inputs Side */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Banner Type</label>
                        <div className="flex gap-2">
                            {['main', 'mini', 'why_jogi'].map(type => (
                                <button 
                                    type="button"
                                    key={type}
                                    onClick={() => setFormData({...formData, type})}
                                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border transition-all uppercase tracking-wider ${formData.type === type ? 'bg-primary text-white border-primary shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-teal-200'}`}
                                >
                                    {type.replace('_', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {formData.type !== 'main' && (
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    value={formData.title}
                                    onChange={e => setFormData({...formData, title: e.target.value})}
                                    placeholder="Slider main title"
                                />
                            </div>
                        )}
                        {formData.type === 'why_jogi' && (
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Label</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    value={formData.label}
                                    onChange={e => setFormData({...formData, label: e.target.value})}
                                    placeholder="Small top label"
                                />
                            </div>
                        )}
                        {formData.type === 'mini' && (
                             <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Redirect Link</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-mono text-sm"
                                    value={formData.link}
                                    onChange={e => setFormData({...formData, link: e.target.value})}
                                    placeholder="/join-now"
                                />
                            </div>
                        )}
                        {formData.type === 'main' && (
                             <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Accessibility Alt Text</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    value={formData.alt}
                                    onChange={e => setFormData({...formData, alt: e.target.value})}
                                    placeholder="Description for screen readers"
                                />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Order</label>
                            <input 
                                type="number" 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                value={formData.order}
                                onChange={e => setFormData({...formData, order: parseInt(e.target.value) || 0})}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {formData.type === 'why_jogi' && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                            <textarea 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm leading-relaxed"
                                rows="3"
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})}
                                placeholder="Long description for the slider content..."
                            ></textarea>
                        </div>
                    )}

                    <div className="pt-4">
                        <button 
                            type="submit"
                            disabled={processing}
                            className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-teal-100 disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Processing Assets...</span>
                                </>
                            ) : (
                                <>
                                    {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
                                    <span>{editingId ? "Update Banner" : "Add New Banner"}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* File Upload Side */}
                <div className="space-y-4">
                    <label className="block text-sm font-bold text-gray-700">Banner Graphic</label>
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative aspect-video group rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center bg-gray-50 overflow-hidden cursor-pointer ${previewUrl ? 'border-primary/30 ring-4 ring-primary/5' : 'border-gray-200 hover:border-primary/50'}`}
                    >
                        {previewUrl ? (
                            <div className="absolute inset-0 w-full h-full">
                                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <p className="text-white font-bold text-sm bg-primary/80 px-4 py-2 rounded-full">Change Image</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3 text-gray-400 group-hover:text-primary transition-colors">
                                <Upload size={40} />
                                <div className="text-center px-4">
                                    <p className="font-bold text-sm">Drop Banner File Here</p>
                                    <p className="text-xs">PNG or JPG, Recommended Aspect 16:9</p>
                                </div>
                            </div>
                        )}
                        
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            onChange={handleFileSelect}
                            className="hidden"
                            accept="image/*"
                        />
                    </div>
                    {selectedFile && (
                        <div className="flex items-center gap-2 text-[11px] font-bold text-primary bg-teal-50 px-3 py-1.5 rounded-full w-fit">
                            <ImageIcon size={12} />
                            {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                        </div>
                    )}
                </div>
            </div>
        </form>
      </div>

      <div className="flex items-center gap-2 mb-4">
          <h2 className="text-xl font-bold text-gray-900">Current Assets</h2>
          <span className="px-3 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">{banners.length} total</span>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {banners.map(banner => (
          <div key={banner._id} className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative group hover:shadow-xl hover:shadow-gray-200/50 transition-all">
            <div className="relative h-56 overflow-hidden bg-gray-100">
                <img 
                    src={`${process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '')}/${banner.image}`} 
                    alt={banner.title || banner.alt} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
                
                {/* Overlay Badge */}
                <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border shadow-sm ${getTypeColor(banner.type)}`}>
                        {getIcon(banner.type)}
                        {banner.type.replace('_', ' ')}
                    </span>
                    <span className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-[10px] font-black text-gray-900 border border-gray-100 shadow-sm">
                        ORDER {banner.order}
                    </span>
                </div>

                <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
                    <button 
                        onClick={() => handleEdit(banner)}
                        className="bg-white text-primary p-2.5 rounded-2xl shadow-xl hover:bg-gray-50 transition-all active:scale-95"
                    >
                        <Edit2 size={20} />
                    </button>
                    <button 
                        onClick={() => deleteBanner(banner._id)}
                        className="bg-red-500 text-white p-2.5 rounded-2xl shadow-xl hover:bg-red-600 transition-all active:scale-95"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>
            
            <div className="p-6">
                <h3 className="font-bold text-gray-900 text-lg leading-tight mb-2 truncate">{banner.title || banner.alt || 'No Metadata Provided'}</h3>
                
                {banner.type === 'why_jogi' && banner.description && (
                    <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed mb-4">{banner.description}</p>
                )}
                
                {banner.type === 'mini' && banner.link && (
                    <div className="flex items-center gap-1.5 text-primary text-[11px] font-bold py-1 px-2 bg-teal-50 rounded-md w-fit">
                        Link: {banner.link}
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-4">
                    <span className="text-[10px] text-gray-400 font-medium">Added on {new Date(banner.createdAt).toLocaleDateString()}</span>
                    <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${banner.isActive ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                        <span className="text-[10px] uppercase font-bold text-gray-500">{banner.isActive ? 'Live' : 'Hidden'}</span>
                    </div>
                </div>
            </div>
          </div>
        ))}
      </div>
      
      {banners.length === 0 && !loading && (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
              <LayoutGrid size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium">No banners found. Upload one to get started.</p>
          </div>
      )}
    </div>
  );
}
