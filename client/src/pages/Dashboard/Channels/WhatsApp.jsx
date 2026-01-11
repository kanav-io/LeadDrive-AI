import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import {
  CheckCircle, Trash2, FileSpreadsheet,
  Download, Loader2, AlertCircle, Plus,
  MoreVertical, Pencil, Server, Wifi, QrCode, Copy, Share2, Link, Play, ShieldCheck, Users, Upload, X, HelpCircle
} from 'lucide-react';
import { apiFetch } from '../../../utils/api';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import InputGroup from '../../../components/ui/InputGroup';
import Badge from '../../../components/ui/Badge';

// --- COMPONENT: LEAD FORM MODAL (Manual Add/Edit) ---
const LeadFormModal = ({ initialData, onClose, onSuccess }) => {
  const isEdit = !!initialData;

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    phone: initialData?.leadContact?.phone || initialData?.phone || ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem('token');
      const url = isEdit ? `/api/client/leads/${initialData.id}` : '/api/client/leads';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...formData, platform: 'whatsapp' })
      });

      const data = await res.json();

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        if (data.details) {
          const mappedErrors = {};
          Object.entries(data.details).forEach(([key, value]) => {
            if (value._errors && value._errors.length > 0) {
              mappedErrors[key] = value._errors[0];
            }
          });
          setErrors(mappedErrors);
        } else {
          setErrors({ general: data.error || "Failed" });
        }
      }
    } catch (err) {
      setErrors({ general: "Network error." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white tracking-tight">
            {isEdit ? 'Edit Contact' : 'Add New Contact'}
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-1" noValidate>
          <InputGroup
            label={
              <span className="flex items-center gap-1">
                Full Name <span className="text-red-500 font-bold">*</span>
              </span>
            }
            placeholder="John Doe"
            value={formData.name}
            error={errors.name}
            onChange={e => {
              setFormData({ ...formData, name: e.target.value });
              if (errors.name) setErrors(prev => ({ ...prev, name: null }));
            }}
          />
          <InputGroup
            label={
              <span className="flex items-center gap-1">
                Phone Number <span className="text-red-500 font-bold">*</span>
              </span>
            }
            placeholder="+91..."
            value={formData.phone}
            error={errors.phone}
            onChange={e => {
              setFormData({ ...formData, phone: e.target.value });
              if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
            }}
          />

          {errors.general && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] rounded-lg mb-4 flex items-center gap-2">
              <AlertCircle size={14} /> {errors.general}
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? <Loader2 className="animate-spin w-4 h-4 mx-auto" /> : (isEdit ? 'Save Changes' : 'Add Contact')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENT: IMPORT CSV MODAL ---
const ImportModal = ({ onClose, onSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const downloadTemplate = () => {
    const csvContent = "Name,Phone\nJohn Doe,+919999988888\nSarah Smith,+918888877777";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute("download", "whatsapp_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        if (!results.meta.fields?.some(f => f.toLowerCase() === 'name') || !results.meta.fields?.some(f => f.toLowerCase() === 'phone')) {
          setError("Invalid CSV format.");
          setUploading(false);
          return;
        }
        const formattedData = results.data.map(row => ({ name: row.Name || row.name, phone: row.Phone || row.phone || '', platform: 'whatsapp', source: 'manual' }));
        try {
          const token = localStorage.getItem('token');
          const res = await apiFetch('/api/client/leads/bulk', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(formattedData) });
          const data = await res.json();
          if (res.ok) setResult(data);
          else setError("Import Failed");
        } catch (err) { setError("Network error."); } finally { setUploading(false); }
      }
    });
  };

  if (result) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
          <div className="mb-6 text-center">
            <CheckCircle className="mx-auto w-12 h-12 text-emerald-400 mb-3" />
            <h3 className="text-xl font-bold text-white tracking-tight">Sync Complete</h3>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex flex-col items-center">
              <span className="text-2xl font-bold text-white">{result.imported}</span>
              <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">Success</span>
            </div>
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex flex-col items-center">
              <span className="text-2xl font-bold text-white">{result.failed}</span>
              <span className="text-[10px] text-red-400 font-black uppercase tracking-widest">Skipped</span>
            </div>
          </div>
          {result.failed > 0 && (
            <div className="bg-[#050508] rounded-xl border border-white/5 p-4 mb-6 max-h-40 overflow-y-auto scrollbar-thin">
              <h4 className="text-[10px] font-black text-gray-500 uppercase mb-3 flex items-center gap-2"><AlertCircle className="w-3 h-3" /> Skip Reasons</h4>
              {result.errors?.map((err, idx) => (
                <div key={idx} className="flex gap-3 text-[11px] border-b border-white/5 py-1.5 text-red-400">Row {err.row}: {err.error}</div>
              ))}
            </div>
          )}
          <Button className="w-full" onClick={() => { onSuccess(); onClose(); }}>Done</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0F111A] border border-white/10 rounded-3xl w-full max-w-lg p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"><X /></button>
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#25D366]/10 flex items-center justify-center border border-[#25D366]/20"><FileSpreadsheet className="text-[#25D366]" /></div>
          <div><h3 className="text-xl font-bold text-white tracking-tight">Bulk Audience Upload</h3><p className="text-sm text-gray-500 font-medium italic">CSV Format: Name, Phone</p></div>
        </div>
        <div className="bg-[#050508] border border-white/5 rounded-2xl p-5 mb-8">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="text-xs text-gray-300 leading-relaxed font-medium">
                Please ensure your CSV contains a <strong className="text-white">Name</strong> and a <strong className="text-white">Phone</strong> column.
              </p>
              <button onClick={downloadTemplate} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#25D366] hover:text-[#20bd5b] mt-2 transition-colors">
                <Download className="w-3 h-3" /> Download Template
              </button>
            </div>
          </div>
        </div>
        <div className="relative group cursor-pointer">
          <input type="file" accept=".csv" onChange={handleFileChange} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
          <div className="border-2 border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center bg-black/40 group-hover:bg-black/60 group-hover:border-[#25D366]/50 transition-all">
            {uploading ? <Loader2 className="w-10 h-10 text-[#25D366] animate-spin mb-4" /> : <Upload className="w-10 h-10 text-gray-600 group-hover:text-[#25D366] mb-4 transition-colors" />}
            <p className="text-sm font-black uppercase tracking-widest text-gray-400 group-hover:text-white">Click to Upload CSV</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const WhatsAppPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showImport, setShowImport] = useState(false);
  const [leadModal, setLeadModal] = useState({ show: false, data: null });
  const [leads, setLeads] = useState([]);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const loadLeads = async () => {
    const startTime = Date.now();
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const allLeads = data.leads || [];
        setLeads(allLeads.filter(l => l.platform === 'whatsapp'));
      }
    } catch (error) { console.error(error); }
    finally {
      const elapsed = Date.now() - startTime;
      const buffer = Math.max(0, 1200 - elapsed);
      setTimeout(() => {
        setIsLoading(false);
      }, buffer);
    }
  };

  const handleDelete = async (id) => {
    setActiveMenuId(null);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({})
      });
      if (res.ok) loadLeads();
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    loadLeads();
    const channel = new BroadcastChannel('whatsapp_sync');
    channel.onmessage = (event) => {
      if (event.data === 'refresh_integrations') {
        setIsLoading(true);
        loadLeads();
      }
    };
    return () => channel.close();
  }, []);

  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    if (activeMenuId) window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [activeMenuId]);

  const GradientBlob = ({ className }) => (
    <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#128C7E] via-[#25D366] to-[#075E54] ${className}`} />
  );

  if (isLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white overflow-hidden">
        <GradientBlob className="w-[400px] h-[400px] md:w-[800px] md:h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[#25D366] blur-2xl opacity-20 rounded-full" />
            <svg viewBox="0 0 24 24" className="w-12 h-12 text-white relative z-10 opacity-20" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.431 5.63 1.432h.006c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </div>
          <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 pb-10 relative" onClick={() => setActiveMenuId(null)}>

      <style>{`
        @keyframes silkyRise {
          0% { opacity: 0; transform: translateY(30px) scale(0.98); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-silky { animation: silkyRise 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
        .delay-100 { animation-delay: 0.2s; }
        .delay-200 { animation-delay: 0.4s; }
        .delay-300 { animation-delay: 0.6s; }
      `}</style>

      <GradientBlob className="w-[400px] h-[400px] md:w-[800px] md:h-[800px] top-[-20%] -left-40 animate-pulse" />

      <div className="flex flex-col md:flex-row justify-between items-end bg-[#08090F] border border-white/5 p-6 rounded-[24px] gap-4 animate-silky">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-[#25D366]/10 rounded-2xl border border-[#25D366]/20 flex items-center justify-center p-3">
            <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">WhatsApp Engine</h1>
            <p className="text-sm text-gray-500 mt-1">Automated campaign protocols and device management.</p>
          </div>
        </div>
        <button className="px-8 py-3 bg-[#25D366] text-black rounded-xl font-bold text-[11px] uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-3 shadow-lg shadow-[#25D366]/20">
          <Play size={14} className="fill-black" /> Execute Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-silky delay-100">
            <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-indigo-500/10 rounded-lg"><Wifi size={18} className="text-indigo-400" /></div>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">Connected <CheckCircle size={10} /></span>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">API Latency</p>
                <p className="text-xl font-bold text-white">24ms</p>
              </div>
            </div>
            <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-emerald-500/10 rounded-lg"><ShieldCheck size={18} className="text-emerald-400" /></div>
                <span className="text-[10px] font-bold text-white bg-white/5 px-2 py-1 rounded-md">Tier 1</span>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Quality Rating</p>
                <p className="text-xl font-bold text-white">High</p>
              </div>
            </div>
            <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-orange-500/10 rounded-lg"><Server size={18} className="text-orange-400" /></div>
                <span className="text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-1 rounded-md">Active</span>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Webhook Status</p>
                <p className="text-xl font-bold text-white">Listening</p>
              </div>
            </div>
          </div>

          <div className="bg-[#08090F] border border-white/5 rounded-[24px] p-8 flex flex-col md:flex-row items-center gap-8 shadow-sm animate-silky delay-200">
            <div className="bg-white p-3 rounded-2xl shrink-0">
              <QrCode size={140} className="text-black opacity-90" />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Pair New Device</h3>
                <p className="text-sm text-gray-500 mt-1">Scan this code with your WhatsApp mobile app to link a new number for outreach.</p>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#25D366]/10 rounded-lg"><Link size={16} className="text-[#25D366]" /></div>
                  <span className="text-xs text-gray-400 font-mono">https://wa.me/qr/382910...</span>
                </div>
                <button className="p-2 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white transition-colors">
                  <Copy size={16} />
                </button>
              </div>

              <div className="flex gap-3">
                <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-lg border border-white/10 transition-all flex items-center gap-2">
                  <Share2 size={14} /> Share Link
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 animate-silky delay-300">
          <div className="bg-[#08090F] border border-white/5 rounded-[24px] overflow-hidden flex flex-col h-[550px] shadow-2xl">
            <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center bg-[#0F111A]">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#25D366]" />
                <h2 className="text-sm font-bold text-white tracking-tight">Target Audience</h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLeadModal({ show: true, data: null })}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-bold border border-white/10 flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3 h-3" /> Manual
                </button>
                <button
                  onClick={() => setShowImport(true)}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/20"
                >
                  <Upload className="w-3 h-3" /> Import
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/10">
              {leads.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full px-6 text-center space-y-2 opacity-50">
                  <Users size={40} className="text-gray-600 mb-2" />
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Audience Empty</p>
                  <p className="text-[10px] font-medium text-gray-600 leading-relaxed px-4">
                  Add contacts manually or import a CSV to start reaching out to customers proactively.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-[#0F111A] sticky top-0 z-10 text-[9px] font-black text-gray-600 uppercase tracking-widest border-b border-white/5">
                    <tr><th className="px-6 py-4 pl-6">Full Name</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right pr-6"></th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.map(lead => (
                      <tr key={lead.id} className="hover:bg-white/[0.01] group transition-colors">
                        <td className="px-6 py-4 pl-6">
                          <div className="text-white font-bold text-[13px] tracking-tight">{lead.name}</div>
                          <div className="text-[10px] text-gray-500 font-mono mt-0.5">{lead.phone}</div>
                        </td>
                        <td className="px-6 py-4"><Badge status={lead.status} className="scale-75 origin-left" /></td>
                        <td className="px-6 py-4 text-right relative pr-6">
                          <button onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === lead.id ? null : lead.id); }} className="p-1.5 rounded-lg text-gray-600 hover:text-white transition-all"><MoreVertical size={16} /></button>

                          {activeMenuId === lead.id && (
                            <div className="absolute right-8 top-8 w-28 bg-[#0F111A] border border-white/10 rounded-xl shadow-2xl z-[160] flex flex-col overflow-hidden animate-in zoom-in-95 origin-top-right">
                              <button onClick={() => setLeadModal({ show: true, data: lead })} className="w-full text-left px-4 py-3 text-[10px] font-bold uppercase text-gray-300 hover:bg-white/5 flex items-center gap-2 border-b border-white/5"><Pencil size={12} /> Edit</button>
                              <button onClick={() => handleDelete(lead.id)} className="w-full text-left px-4 py-3 text-[10px] font-bold uppercase text-red-400 hover:bg-red-500/10 flex items-center gap-2"><Trash2 size={12} /> Delete</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            <div className="p-4 bg-[#0F111A] border-t border-white/5 relative group">
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{leads.length} Contacts Queued</span>
                <div className="group/info relative cursor-help">
                  <HelpCircle className="w-5 h-5 text-indigo-400 opacity-80 hover:opacity-100 transition-all" />
                  <div className="absolute bottom-full right-0 mb-3 w-52 p-3 bg-[#1A1F2E] border border-white/10 rounded-xl shadow-2xl opacity-0 group-hover/info:opacity-100 transition-all pointer-events-none z-50 translate-y-1 group-hover/info:translate-y-0 text-center">
                    <p className="text-[10px] text-gray-300 leading-relaxed font-medium">
                      Add contacts here that you want the AI to <span className="text-white font-bold">Reach Out</span> to proactively from your side.
                    </p>
                    <div className="absolute -bottom-1 right-1 w-2 h-2 bg-[#1A1F2E] border-r border-b border-white/10 transform rotate-45" />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {showImport && <ImportModal onClose={() => setShowImport(false)} onSuccess={loadLeads} />}
      {leadModal.show && <LeadFormModal initialData={leadModal.data} onClose={() => setLeadModal({ show: false, data: null })} onSuccess={loadLeads} />}
    </div>
  );
};

export default WhatsAppPage;