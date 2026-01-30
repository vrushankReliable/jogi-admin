"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { Plus, Edit, Trash2, Save, X, MessageSquare, Filter } from "lucide-react";

export default function FaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [isEditing, setIsEditing] = useState(null); 
  const [formData, setFormData] = useState({ question: "", answer: "", category: "ALL" });
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState("ALL");

  const categories = ["ALL", "ONLINE CONSULTATION", "PANCHAKARMA"];

  const fetchFaqs = async () => {
    try {
      const { data } = await api.get("/admin/faqs/all");
      setFaqs(data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchFaqs(); }, []);

  const handleCreate = async () => {
    try {
      await api.post("/admin/faqs", formData);
      setIsCreating(false);
      setFormData({ question: "", answer: "", category: "ALL" });
      fetchFaqs();
    } catch (err) { alert("Failed to create FAQ"); }
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/admin/faqs/${id}`, formData);
      setIsEditing(null);
      setFormData({ question: "", answer: "", category: "ALL" });
      fetchFaqs();
    } catch (err) { alert("Failed to update FAQ"); }
  };

  const startEdit = (faq) => {
    setIsEditing(faq._id);
    setIsCreating(false);
    setFormData({ question: faq.question, answer: faq.answer, category: faq.category || "ALL" });
  };

  const deleteFaq = async (id) => {
    if(!confirm("Are you sure you want to delete this FAQ?")) return;
    await api.delete(`/admin/faqs/${id}`);
    fetchFaqs();
  };

  const filteredFaqs = activeTab === "ALL" 
    ? faqs 
    : faqs.filter(f => f.category === activeTab);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-montserrat tracking-tight leading-none">FAQs Knowledge Base</h1>
          <p className="text-gray-500 mt-2 text-sm font-medium">Manage and categorize patient common queries</p>
        </div>
        {!isCreating && !isEditing && (
          <button 
            onClick={() => setIsCreating(true)}
            className="group bg-primary text-white pl-4 pr-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-[#2d585f] hover:shadow-lg hover:shadow-teal-900/10 transition-all font-bold active:scale-95"
          >
            <Plus size={22} className="group-hover:rotate-90 transition-transform duration-300" /> 
            Add New FAQ
          </button>
        )}
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex gap-2 bg-gray-100/50 p-1.5 rounded-2xl w-fit">
          {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === cat ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'}`}
              >
                  {cat}
              </button>
          ))}
      </div>

      {/* Form Area */}
      {(isCreating || isEditing) && (
        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-teal-100 mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-teal-50 text-primary rounded-xl">
              <MessageSquare size={24} />
            </div>
            <h3 className="font-bold text-gray-900 text-xl">{isEditing ? "Update Information" : "Curate New FAQ"}</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Query Subject (Question)</label>
                <input 
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none transition-all font-bold text-gray-900 placeholder:font-normal" 
                  placeholder="How can Jogi Ayurved help with hair loss?" 
                  value={formData.question}
                  onChange={e => setFormData({...formData, question: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Consultation Category</label>
                <div className="grid grid-cols-1 gap-2">
                    {categories.map(cat => (
                        <button 
                            key={cat}
                            type="button"
                            onClick={() => setFormData({...formData, category: cat})}
                            className={`px-5 py-3 rounded-xl text-left text-sm font-bold border transition-all flex items-center justify-between ${formData.category === cat ? 'border-primary bg-teal-50/50 text-primary' : 'border-gray-100 text-gray-500 hover:border-teal-200 hover:bg-gray-50'}`}
                        >
                            {cat}
                            {formData.category === cat && <div className="w-2 h-2 rounded-full bg-primary shadow-sm shadow-primary/40"></div>}
                        </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Detailed Explanation (Answer)</label>
              <textarea 
                className="flex-1 w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-teal-500 focus:bg-white outline-none transition-all leading-relaxed text-gray-700 min-h-[200px]" 
                placeholder="Provide a comprehensive answer..." 
                value={formData.answer}
                onChange={e => setFormData({...formData, answer: e.target.value})}
              ></textarea>
            </div>
          </div>

          <div className="flex gap-4 mt-10 pt-8 border-t border-gray-50">
            <button 
              onClick={isEditing ? () => handleUpdate(isEditing) : handleCreate}
              className="bg-primary text-white pl-6 pr-8 py-3.5 rounded-2xl flex items-center gap-3 hover:bg-[#2d585f] font-black uppercase text-xs tracking-widest transition-all shadow-lg shadow-teal-900/10 active:scale-95"
            >
              <Save size={18} /> {isEditing ? "Commit Changes" : "Publish to Library"}
            </button>
            <button 
              onClick={() => { setIsCreating(false); setIsEditing(null); setFormData({question:"",answer:"",category:"ALL"}); }}
              className="px-6 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-gray-100 text-gray-500 font-bold text-xs uppercase tracking-widest transition-all"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid gap-6 pb-20">
        {filteredFaqs.map((faq, index) => (
          <div key={faq._id} className="relative group animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${index * 50}ms` }}>
            <div className="absolute -inset-1 bg-gradient-to-r from-teal-50 to-white rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity blur-lg -z-10"></div>
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 group-hover:border-teal-200 transition-all flex md:items-center gap-6 relative overflow-hidden">
                
                {/* Visual Accent */}
                <div className="hidden md:flex shrink-0 w-12 h-12 bg-teal-50 text-primary rounded-2xl items-center justify-center font-black">
                    {index + 1}
                </div>

                <div className="flex-1 pr-12">
                   <div className="flex items-center gap-3 mb-2">
                        <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded-lg text-[9px] font-black uppercase tracking-widest">
                            {faq.category || 'ALL'}
                        </span>
                        <div className={`w-1.5 h-1.5 rounded-full ${faq.isPublished ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                   </div>
                   <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-primary transition-colors cursor-default">{faq.question}</h3>
                   <p className="text-gray-600 mt-2 leading-relaxed text-sm line-clamp-3">{faq.answer}</p>
                </div>

                <div className="absolute top-8 right-8 flex gap-1 translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                  <button 
                    onClick={() => startEdit(faq)} 
                    className="p-3 bg-teal-50 text-primary hover:bg-primary hover:text-white rounded-2xl transition-all active:scale-90"
                    title="Edit FAQ"
                  >
                    <Edit size={20}/>
                  </button>
                  <button 
                    onClick={() => deleteFaq(faq._id)} 
                    className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all active:scale-90"
                    title="Delete FAQ"
                  >
                    <Trash2 size={20}/>
                  </button>
                </div>
            </div>
          </div>
        ))}
        
        {filteredFaqs.length === 0 && (
            <div className="text-center py-32 bg-gray-50/50 rounded-[3rem] border-4 border-dashed border-gray-100">
                <div className="w-20 h-20 bg-white shadow-inner rounded-full flex items-center justify-center mx-auto mb-6">
                    <Filter className="text-gray-200" size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-400 font-montserrat tracking-tight">No Queries in this Category</h3>
                <p className="text-gray-400 text-sm mt-2">Try selecting another filter or curate a new entry.</p>
            </div>
        )}
      </div>
    </div>
  );
}
