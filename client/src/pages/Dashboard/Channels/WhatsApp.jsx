import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { 
  MessageSquare, Zap, ShieldCheck, Info, Upload, Users, Send, 
  CheckCircle2, Trash2, FileText, Play, X, FileSpreadsheet, 
  Download, Loader2, AlertCircle, Plus, CheckCircle, AlertTriangle, 
  MoreVertical, Pencil, Server, Wifi, QrCode, Copy, Share2, Link
} from 'lucide-react';
import { apiFetch } from '../../../utils/api';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import InputGroup from '../../../components/ui/InputGroup';
import Badge from '../../../components/ui/Badge';

// --- COMPONENT: LEAD FORM MODAL (Manual Add/Edit) ---
const LeadFormModal = ({ initialData, onClose, onSuccess }) => {
  const isEdit = !!initialData;
  
  // Correctly mapping data for the form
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
          // Mapping Zod formatted errors to individual fields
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
            <X className="w-5 h-5"/>
          </button>
        </div>
  
        {/* ADDED noValidate HERE */}
        <form onSubmit={handleSubmit} className="space-y-1" noValidate>
          <InputGroup 
            label={
              <span className="flex items-center gap-1">
                Full Name <span className="text-red-500 font-bold">*</span>
              </span>
            }
            placeholder="John Doe"
            value={formData.name} 
            error={errors.name} // This will now show "Name is required" from Zod
            onChange={e => {
                setFormData({...formData, name: e.target.value});
                if(errors.name) setErrors(prev => ({...prev, name: null}));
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
            error={errors.phone} // This will show your custom Zod phone error
            onChange={e => {
                setFormData({...formData, phone: e.target.value});
                if(errors.phone) setErrors(prev => ({...prev, phone: null}));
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
              {loading ? <Loader2 className="animate-spin w-4 h-4 mx-auto"/> : (isEdit ? 'Save Changes' : 'Add Contact')}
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
  const [showImport, setShowImport] = useState(false);
  const [leadModal, setLeadModal] = useState({ show: false, data: null });
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const allLeads = data.leads || [];
        setLeads(allLeads.filter(l => l.platform === 'whatsapp'));
      }
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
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

  useEffect(() => { loadLeads(); }, []);

  useEffect(() => {
    const handleOutsideClick = () => setActiveMenuId(null);
    if (activeMenuId) window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [activeMenuId]);

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 pb-10" onClick={() => setActiveMenuId(null)}>
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end bg-[#08090F] border border-white/5 p-6 rounded-[24px] gap-4">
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-indigo-500/10 rounded-lg"><Wifi size={18} className="text-indigo-400"/></div>
                        <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">Connected <CheckCircle size={10}/></span>
                    </div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">API Latency</p>
                        <p className="text-xl font-bold text-white">24ms</p>
                    </div>
                </div>
                <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-emerald-500/10 rounded-lg"><ShieldCheck size={18} className="text-emerald-400"/></div>
                        <span className="text-[10px] font-bold text-white bg-white/5 px-2 py-1 rounded-md">Tier 1</span>
                    </div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Quality Rating</p>
                        <p className="text-xl font-bold text-white">High</p>
                    </div>
                </div>
                <div className="bg-[#08090F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start">
                        <div className="p-2 bg-orange-500/10 rounded-lg"><Server size={18} className="text-orange-400"/></div>
                        <span className="text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-1 rounded-md">Active</span>
                    </div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Webhook Status</p>
                        <p className="text-xl font-bold text-white">Listening</p>
                    </div>
                </div>
            </div>

            <div className="bg-[#08090F] border border-white/5 rounded-[24px] p-8 flex flex-col md:flex-row items-center gap-8 shadow-sm">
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
                            <div className="p-2 bg-[#25D366]/10 rounded-lg"><Link size={16} className="text-[#25D366]"/></div>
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

        <div className="lg:col-span-1">
          <div className="bg-[#08090F] border border-white/5 rounded-[24px] overflow-hidden flex flex-col h-[550px] shadow-2xl">
            <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center bg-[#0F111A]">
                <div className="flex items-center gap-2">
                    <Users size={16} className="text-[#25D366]"/>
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
               {loading ? (
                  <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-[#25D366]"/></div>
                ) : leads.length === 0 ? (
                  <div className="py-24 text-center opacity-20 italic text-xs text-gray-400 font-bold uppercase tracking-widest">Audience Empty</div>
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
                          <td className="px-6 py-4"><Badge status={lead.status} className="scale-75 origin-left"/></td>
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
            <div className="p-4 bg-[#0F111A] border-t border-white/5 text-center">
                <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">{leads.length} Contacts Queued</span>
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