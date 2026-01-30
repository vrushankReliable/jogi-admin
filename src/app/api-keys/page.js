"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { Copy, Trash2, AlertTriangle, Key } from "lucide-react";

export default function ApiKeysPage() {
  const [keys, setKeys] = useState([]);
  const [newKey, setNewKey] = useState(null); // Stores the newly created key (sensitive info shown once)
  const [name, setName] = useState("");

  const fetchKeys = async () => {
    try {
      const { data } = await api.get("/admin/api-keys");
      setKeys(data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchKeys(); }, []);

  const generateKey = async () => {
    if (!name) return alert("Enter a name");
    try {
      const { data } = await api.post("/admin/api-keys", {
          name,
          scopes: ["blogs_read", "diseases_read", "faqs_read", "banners_read"]
      });
      setNewKey(data.data); // Contains full key string
      setName("");
      fetchKeys();
    } catch (err) { alert("Failed"); }
  };

  const revokeKey = async (id) => {
    if(!confirm("Revoke key? This cannot be undone.")) return;
    try {
        await api.delete(`/admin/api-keys/${id}`);
        fetchKeys();
    } catch (err) { alert("Failed"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">API Keys</h1>
          <p className="text-gray-500 mt-1">Generate and manage access keys for public clients</p>
        </div>
      </div>

      {/* Generator */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Key size={120} className="text-indigo-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Generate New API Key</h2>
        <div className="flex gap-4 relative z-10">
            <input 
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Key Name (e.g. Mobile App, Website Frontend)"
                value={name}
                onChange={e => setName(e.target.value)}
            />
            <button 
                onClick={generateKey}
                className="bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200"
            >
                Generate Key
            </button>
        </div>

        {/* Success Display */}
        {newKey && (
            <div className="mt-6 p-5 bg-green-50 border border-green-200 rounded-xl relative z-10">
                <div className="flex items-start gap-4">
                    <div className="bg-green-100 p-2 rounded-lg text-green-600">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-green-900 text-lg">Key Generated Successfully!</h4>
                        <p className="text-green-700 text-sm mb-4">Copy this key now. It will never be shown again for security reasons.</p>
                        <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-green-200 font-mono text-sm break-all shadow-inner">
                            <span className="flex-1 text-gray-800">{newKey.key}</span>
                            <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(newKey.key);
                                    alert("Copied to clipboard!");
                                }} 
                                className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-md transition-all shrink-0 border border-green-100"
                            >
                                <Copy size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="p-4 font-semibold text-gray-900">Name</th>
              <th className="p-4 font-semibold text-gray-900">Key Identifier</th>
              <th className="p-4 font-semibold text-gray-900">Created At</th>
              <th className="p-4 font-semibold text-gray-900 text-center">Status</th>
              <th className="p-4 font-semibold text-gray-900 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {keys.map(k => (
                <tr key={k._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 font-bold text-gray-900">{k.name}</td>
                    <td className="p-4 font-mono text-sm text-gray-500">{k.keyId}</td>
                    <td className="p-4 text-gray-500 text-sm">{new Date(k.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${k.revoked ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                            {k.revoked ? "Revoked" : "Active"}
                        </span>
                    </td>
                    <td className="p-4 text-right">
                        {!k.revoked && (
                            <button onClick={() => revokeKey(k._id)} className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-all">
                                <Trash2 size={18} />
                            </button>
                        )}
                    </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
