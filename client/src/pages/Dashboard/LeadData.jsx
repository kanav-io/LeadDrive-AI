import React, { useState, useEffect, useRef } from 'react';
import Papa from 'papaparse'; 
import { 
  Search, Upload, Plus, MoreVertical, X, 
  MessageSquare, Phone, Mail, Send, 
  Clock, Loader2, FileSpreadsheet, Download, AlertCircle,
  Pencil, Trash2, CheckCircle, AlertTriangle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import { extractValidationErrors } from '../../utils/formUtils';
import { SUPPORTED_PLATFORMS, DEFAULT_PLATFORM } from '../../../../shared/src/constants';
import { apiFetch } from '../../utils/api';

// --- HELPER: Format Time ---
const formatTimeAgo = (dateString) => {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString(); 
};

// --- HELPER: Platform Icons ---
const getPlatformIcon = (platform) => {
  switch(platform?.toLowerCase()) {
    case 'whatsapp': return <MessageSquare className="w-4 h-4 text-green-500" />;
    case 'email': return <Mail className="w-4 h-4 text-orange-500" />;
    case 'sms': return <Phone className="w-4 h-4 text-blue-500" />;
    case 'telegram': return <Send className="w-4 h-4 text-blue-400" />;
    default: return <MessageSquare className="w-4 h-4 text-gray-500" />;
  }
};

// --- COMPONENT: IMPORT CSV MODAL ---
const ImportModal = ({ onClose, onSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); 

  const downloadTemplate = () => {
    const csvContent = "Name,Phone,Email,Platform\nJohn Doe,+15550101,,whatsapp\nAlice Smith,,alice@example.com,email";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "leads_template.csv");
    link.style.visibility = 'hidden';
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
        if (!results.meta.fields || !results.meta.fields.some(f => f.toLowerCase() === 'name')) {
          setError("Invalid CSV format. Please make sure you have a 'Name' column.");
          setUploading(false);
          return;
        }

        const formattedData = results.data.map(row => ({
          name: row.Name || row.name,
          email: row.Email || row.email || '',
          phone: row.Phone || row.phone || '',
          platform: (row.Platform || row.platform || 'whatsapp').toLowerCase()
        }));

        try {
          const token = localStorage.getItem('token');
          const res = await apiFetch('/api/client/leads/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(formattedData)
          });

          const data = await res.json();

          if (res.ok) {
            setResult(data);
          } else {
            setError("Import Failed: " + (data.error || "Unknown error"));
          }
        } catch (error) {
          setError("Network error occurred.");
        } finally {
          setUploading(false);
        }
      }
    });
  };

  // --- VIEW 2: IMPORT SUMMARY REPORT ---
  if (result) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
          
          <div className="mb-6 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 mb-3">
              <FileSpreadsheet className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-white">Import Complete</h3>
            <p className="text-sm text-gray-400">Here is the summary of your upload.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex flex-col items-center">
              <CheckCircle className="w-6 h-6 text-emerald-400 mb-2" />
              <span className="text-2xl font-bold text-white">{result.imported}</span>
              <span className="text-xs text-emerald-400 font-medium uppercase tracking-wide">Success</span>
            </div>
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex flex-col items-center">
              <AlertTriangle className="w-6 h-6 text-red-400 mb-2" />
              <span className="text-2xl font-bold text-white">{result.failed}</span>
              <span className="text-xs text-red-400 font-medium uppercase tracking-wide">Skipped</span>
            </div>
          </div>

          {result.failed > 0 && (
            <div className="bg-[#050508] rounded-xl border border-white/5 p-4 mb-6 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                <AlertCircle className="w-3 h-3" /> Error Log
              </h4>
              <div className="space-y-2">
                {result.errors?.map((err, idx) => (
                  <div key={idx} className="flex gap-3 text-xs border-b border-white/5 last:border-0 pb-2 last:pb-0">
                    <span className="text-gray-500 font-mono shrink-0">Row {err.row}:</span>
                    <span className="text-red-400">{err.error}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button 
            className="w-full" 
            onClick={() => {
              onSuccess(); 
              onClose();
            }}
          >
            Done
          </Button>
        </div>
      </div>
    );
  }

  // --- VIEW 1: UPLOAD AREA ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20"><FileSpreadsheet className="w-5 h-5 text-indigo-400" /></div>
          <div><h3 className="text-xl font-bold text-white">Import Leads</h3><p className="text-sm text-gray-400">Upload a CSV file to add leads in bulk.</p></div>
        </div>
        
        <div className="bg-[#050508] border border-white/5 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
             <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
             <div className="space-y-2">
                <p className="text-sm text-gray-300 font-medium">CSV Requirements:</p>
                <ul className="text-xs text-gray-400 list-disc list-inside space-y-1">
                  <li><strong>Name</strong> (Required)</li>
                  <li><strong>Contact</strong>: Phone OR Email required.</li>
                </ul>
                <button onClick={downloadTemplate} className="flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 mt-2 transition-colors"><Download className="w-3 h-3" /> Download Sample CSV</button>
             </div>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">{error}</div>}

        <div className="relative group cursor-pointer">
          <input type="file" accept=".csv" onChange={handleFileChange} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
          <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center bg-[#050508]/50 group-hover:bg-[#050508] group-hover:border-indigo-500/50 transition-all">
             {uploading ? <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" /> : <Upload className="w-8 h-8 text-gray-500 group-hover:text-indigo-400 mb-2 transition-colors" />}
             <p className="text-sm font-medium text-white">{uploading ? "Uploading..." : "Click to Upload CSV"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT: LEAD FORM MODAL (ADD / EDIT) ---
const LeadFormModal = ({ initialData, onClose, onSuccess }) => {
  const isEditMode = !!initialData;
  const [formData, setFormData] = useState({ 
    name: initialData?.name || '', 
    email: initialData?.email || '', 
    phone: initialData?.phone || '', 
    platform: initialData?.platform || DEFAULT_PLATFORM,
    status: initialData?.status || 'New'
  });
  
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({}); 

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setFormData(prev => {
      const newData = { ...prev, phone: val };
      if (val.length > 0) { newData.email = ''; if (prev.platform === 'email') newData.platform = 'whatsapp'; }
      return newData;
    });
    if (fieldErrors.phone) setFieldErrors({...fieldErrors, phone: null});
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setFormData(prev => {
      const newData = { ...prev, email: val };
      if (val.length > 0) { newData.phone = ''; newData.platform = 'email'; }
      return newData;
    });
    if (fieldErrors.email) setFieldErrors({...fieldErrors, email: null});
  };

  const isPlatformDisabled = (p) => {
    const hasPhone = formData.phone.length > 0;
    const hasEmail = formData.email.length > 0;
    if (hasEmail && p !== 'email') return true;
    if (hasPhone && p === 'email') return true;
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError('');
    setFieldErrors({});

    if (!formData.email && !formData.phone) {
      setGlobalError("Please provide either an Email or a Phone Number.");
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = isEditMode ? `/api/client/leads/${initialData.id}` : '/api/client/leads';
      const method = isEditMode ? 'PUT' : 'POST';

      const res = await apiFetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 400 && data.details) {
          const errors = extractValidationErrors(data);
          setFieldErrors(errors);
        } else {
          throw new Error(data.error || 'Operation failed');
        }
        return; 
      }
      
      onSuccess();
      onClose();
    } catch (err) { 
      setGlobalError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">{isEditMode ? 'Edit Lead' : 'Add New Lead'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
        </div>

        {globalError && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
            label="Full Name"
            placeholder="e.g. John Doe"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            error={fieldErrors.name}
            required
          />
          
          <div className="grid grid-cols-2 gap-4">
            <div className={`transition-opacity ${formData.email ? 'opacity-50' : 'opacity-100'}`}>
              <Input 
                label="Phone"
                placeholder="+1..."
                value={formData.phone}
                onChange={handlePhoneChange}
                disabled={formData.email.length > 0}
                error={fieldErrors.phone}
              />
            </div>
            <div className={`transition-opacity ${formData.phone ? 'opacity-50' : 'opacity-100'}`}>
              <Input 
                label="Email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleEmailChange}
                disabled={formData.phone.length > 0}
                error={fieldErrors.email}
              />
            </div>
          </div>

          {isEditMode && (
             <div>
               <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 ml-1">Status</label>
               <select 
                 value={formData.status} 
                 onChange={(e) => setFormData({...formData, status: e.target.value})} 
                 className="w-full bg-[#050508] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 text-sm"
               >
                 <option value="New">New</option>
                 <option value="Contacted">Contacted</option>
                 <option value="Responded">Responded</option>
                 <option value="Qualified">Qualified</option>
                 <option value="Closed">Closed</option>
               </select>
             </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 ml-1">Platform</label>
            <div className="grid grid-cols-4 gap-2">
              {SUPPORTED_PLATFORMS.map((p) => (
                <button 
                  key={p} 
                  type="button" 
                  disabled={isPlatformDisabled(p)} 
                  onClick={() => setFormData({...formData, platform: p})} 
                  className={`py-2.5 rounded-lg border text-sm font-medium capitalize transition-all ${
                    isPlatformDisabled(p) ? 'bg-[#050508] border-white/5 text-gray-600 cursor-not-allowed opacity-50' 
                    : formData.platform === p ? 'bg-indigo-600 border-indigo-500 text-white' 
                    : 'bg-[#050508] border-white/10 text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-white/5">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? <Loader2 className="animate-spin w-4 h-4"/> : (isEditMode ? 'Save Changes' : 'Create Lead')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENT: CHAT MODAL ---
const LeadDetailModal = ({ lead, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${lead.id}/messages`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setHistory(data); }
    } catch (error) { console.error("Failed to load chat", error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchMessages(); }, [lead.id]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" }); }, [history]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${lead.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ text: newMessage })
      });
      if (res.ok) { setNewMessage(''); fetchMessages(); }
    } catch (err) { console.error("Failed to send", err); } finally { setSending(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in-95 duration-200">
      <div className="relative w-full max-w-2xl bg-[#0F111A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Chat Header */}
        <div className="p-5 border-b border-white/5 bg-[#0F111A]/90 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-sm font-bold text-white shadow-inner border border-white/10">{lead.name.substring(0, 2).toUpperCase()}</div>
            <div>
              <h3 className="text-lg font-bold text-white leading-none mb-1">{lead.name}</h3>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="flex items-center gap-1 capitalize text-indigo-300">{getPlatformIcon(lead.platform)} {lead.platform}</span>
                <span>•</span>
                <Badge status={lead.status} />
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#050508]">
          {loading ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-indigo-500 w-8 h-8"/></div> : history.length === 0 ? <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60"><MessageSquare className="w-12 h-12 mb-2" /><p>No conversation history yet.</p></div> : history.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${msg.sender === 'agent' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-[#1A1F2E] text-gray-200 rounded-bl-none border border-white/5'}`}>
                <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1 flex items-center gap-2 font-medium">
                  <span className="flex items-center gap-1">{getPlatformIcon(msg.platform)} {msg.sender === 'agent' ? 'Agent AI' : lead.name}</span>
                  <span>•</span><span>{msg.time}</span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          <div ref={scrollRef}></div>
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-[#0F111A] backdrop-blur-md flex items-center gap-3">
           <div className="flex-1 relative group">
             <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={`Message via ${lead.platform}...`} className="w-full bg-[#050508] border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-gray-600" />
             <button type="submit" disabled={sending || !newMessage.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 rounded-lg text-white disabled:opacity-50 disabled:bg-transparent hover:bg-indigo-500 transition-colors">
               {sending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4" />}
             </button>
           </div>
        </form>
      </div>
    </div>
  );
};

// --- MAIN PAGE COMPONENT ---
const LeadDataPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null); 
  const [editingLead, setEditingLead] = useState(null);   
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null); 
  const [searchQuery, setSearchQuery] = useState("");

  const loadLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setLeads(data); }
    } catch (error) { console.error("Error loading leads:", error); } finally { setLoading(false); }
  };

  useEffect(() => { loadLeads(); }, []);

  const handleDelete = async (leadId) => {
    if(!window.confirm("Are you sure? This will delete the lead and all chat history.")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${leadId}`, { 
        method: 'DELETE', 
        headers: { 
          'Content-Type': 'application/json', // Ensure header is explicit
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({}) // <--- FIX: Send empty object to satisfy Fastify
      });
      
      if (res.ok) {
        loadLeads();
      } else {
        const data = await res.json();
        alert("Failed to delete lead: " + (data.error || "Unknown error"));
      }
    } catch (err) { 
      console.error(err); 
    }
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500" onClick={() => setActiveMenuId(null)}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div><h2 className="text-2xl font-bold text-white">Lead Data</h2><p className="text-gray-400 text-sm">Manage your prospect lists and conversation history.</p></div>
        <div className="flex gap-3">
          <Button variant="secondary" className="!py-2 !px-4 text-sm" onClick={() => setShowImportModal(true)}><Upload className="w-4 h-4" /> Import CSV</Button>
          <Button variant="primary" className="!py-2 !px-4 text-sm" onClick={() => setShowAddModal(true)}><Plus className="w-4 h-4" /> Add Lead</Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden min-h-[500px] flex flex-col border-white/5 bg-[#0F111A]">
        {/* Search Bar */}
        <div className="p-4 border-b border-white/5 bg-[#0F111A]/50 flex gap-4 sticky left-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input type="text" placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-[#050508] border border-white/10 rounded-lg py-2.5 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 transition-all" />
          </div>
        </div>
        
        {/* Table */}
        <div className="flex-1 overflow-x-auto min-h-[400px]">
          {loading ? <div className="flex flex-col items-center justify-center h-64 text-gray-500"><Loader2 className="animate-spin w-8 h-8 text-indigo-500 mb-4"/><p>Fetching leads...</p></div> : filteredLeads.length === 0 ? <div className="flex flex-col items-center justify-center h-64 text-gray-500 opacity-60"><Phone className="w-12 h-12 mb-3 stroke-1" /><p>No leads found. Add one manually or import a CSV.</p></div> : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#08090F] text-xs uppercase text-gray-500 font-medium sticky top-0 backdrop-blur-sm z-10 border-b border-white/5">
                <tr><th className="py-3 px-6">Lead Name</th><th className="py-3 px-6">Platform</th><th className="py-3 px-6">Contact Info</th><th className="py-3 px-6">Status</th><th className="py-3 px-6">Last Active</th><th className="py-3 px-6 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 px-6 text-white font-medium cursor-pointer" onClick={() => setSelectedLead(lead)}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#1A1F2E] border border-white/10 flex items-center justify-center text-xs text-gray-300 font-bold shadow-inner">
                          {lead.name.substring(0,2).toUpperCase()}
                        </div>
                        <span className="group-hover:text-indigo-400 transition-colors">{lead.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6"><div className="flex items-center gap-2 text-gray-300 capitalize">{getPlatformIcon(lead.platform)}{lead.platform}</div></td>
                    <td className="py-4 px-6 text-gray-400"><div className="flex flex-col gap-0.5 text-xs">{lead.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3"/> {lead.email}</span>}{lead.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {lead.phone}</span>}{!lead.email && !lead.phone && <span className="italic opacity-50">No info</span>}</div></td>
                    <td className="py-4 px-6"><Badge status={lead.status} /></td>
                    <td className="py-4 px-6 text-gray-500"><div className="flex items-center gap-1.5 text-xs"><Clock className="w-3.5 h-3.5" /> {formatTimeAgo(lead.date)}</div></td>
                    <td className="py-4 px-6 text-right relative">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === lead.id ? null : lead.id); }} 
                        className={`p-2 rounded-lg transition-all ${activeMenuId === lead.id ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      
                      {activeMenuId === lead.id && (
                        <div className="absolute right-8 top-8 w-40 bg-[#08090F] border border-white/10 rounded-xl shadow-2xl z-20 overflow-hidden animate-in zoom-in-95 duration-100 origin-top-right">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingLead(lead); setActiveMenuId(null); }} 
                            className="w-full text-left px-4 py-3 text-gray-300 hover:bg-indigo-600/20 hover:text-indigo-300 flex items-center gap-2 transition-colors text-xs"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit Details
                          </button>
                          <div className="border-t border-white/5"></div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDelete(lead.id); setActiveMenuId(null); }} 
                            className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 transition-colors text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete Lead
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {selectedLead && <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}
      
      {showAddModal && <LeadFormModal onClose={() => setShowAddModal(false)} onSuccess={() => { loadLeads(); setShowAddModal(false); }} />}
      
      {editingLead && <LeadFormModal initialData={editingLead} onClose={() => setEditingLead(null)} onSuccess={() => { loadLeads(); setEditingLead(null); }} />}
      
      {showImportModal && <ImportModal onClose={() => setShowImportModal(false)} onSuccess={() => { loadLeads(); setShowImportModal(false); }} />}
    </div>
  );
};

export default LeadDataPage;