import React, { useState, useEffect, useRef } from 'react';
import Papa from 'papaparse'; 
import { 
  Search, Upload, Plus, MoreVertical, X, 
  MessageSquare, Phone, Mail, Send, 
  Clock, Loader2, FileSpreadsheet, Download, AlertCircle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { SUPPORTED_PLATFORMS, DEFAULT_PLATFORM } from '../../../../shared/src/constants';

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

// --- NEW MODAL: IMPORT CSV GUIDE ---
const ImportModal = ({ onClose, onSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // 1. Function to download a sample file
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

  // 2. Handle File Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    setError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        // Validation: Check if "Name" column exists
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
          const res = await fetch('/api/client/leads/bulk', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formattedData)
          });

          if (res.ok) {
            onSuccess(); // Close modal & refresh
          } else {
            const err = await res.json();
            setError("Import Failed: " + (err.error || "Unknown error"));
          }
        } catch (error) {
          console.error("Upload failed", error);
          setError("Network error occurred.");
        } finally {
          setUploading(false);
        }
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Import Leads</h3>
            <p className="text-sm text-gray-400">Upload a CSV file to add leads in bulk.</p>
          </div>
        </div>

        {/* Instructions Block */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
             <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
             <div className="space-y-2">
                <p className="text-sm text-gray-300 font-medium">CSV Format Requirements:</p>
                <ul className="text-xs text-gray-400 list-disc list-inside space-y-1">
                  <li><strong>Name</strong> (Required): Full name of the lead.</li>
                  <li><strong>Phone</strong>: e.g. +1234567890 (Required for WhatsApp/SMS).</li>
                  <li><strong>Email</strong>: Valid email address.</li>
                  <li><strong>Platform</strong>: 'whatsapp', 'email', 'sms', or 'telegram'.</li>
                </ul>
                <button 
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 mt-2 transition-colors"
                >
                  <Download className="w-3 h-3" /> Download Sample CSV
                </button>
             </div>
          </div>
        </div>

        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">{error}</div>}

        {/* Upload Area */}
        <div className="relative group cursor-pointer">
          <input 
            type="file" 
            accept=".csv"
            onChange={handleFileChange}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />
          <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-900/30 group-hover:bg-gray-900/50 group-hover:border-indigo-500/50 transition-all">
             {uploading ? (
               <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
             ) : (
               <Upload className="w-8 h-8 text-gray-500 group-hover:text-indigo-400 mb-2 transition-colors" />
             )}
             <p className="text-sm font-medium text-white">
               {uploading ? "Uploading & Parsing..." : "Click to Upload CSV"}
             </p>
             {!uploading && <p className="text-xs text-gray-500 mt-1">or drag and drop here</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MODAL: ADD MANUAL LEAD (Kept same as before) ---
const AddLeadModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', platform: DEFAULT_PLATFORM });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setFormData(prev => {
      const newData = { ...prev, phone: val };
      if (val.length > 0) {
        newData.email = ''; 
        if (prev.platform === 'email') newData.platform = 'whatsapp'; 
      }
      return newData;
    });
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setFormData(prev => {
      const newData = { ...prev, email: val };
      if (val.length > 0) {
        newData.phone = '';
        newData.platform = 'email';
      }
      return newData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/client/leads', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to add lead');
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isPlatformDisabled = (p) => {
    const hasPhone = formData.phone.length > 0;
    const hasEmail = formData.email.length > 0;
    if (hasEmail && p !== 'email') return true;
    if (hasPhone && p === 'email') return true;
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Add New Lead</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
        </div>
        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Full Name <span className="text-red-500">*</span></label>
            <input required className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className={`transition-opacity ${formData.email ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Phone</label>
              <input className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="+1..." value={formData.phone} onChange={handlePhoneChange} disabled={formData.email.length > 0} />
            </div>
            <div className={`transition-opacity ${formData.phone ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
              <input type="email" className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="john@..." value={formData.email} onChange={handleEmailChange} disabled={formData.phone.length > 0} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Platform</label>
            <div className="grid grid-cols-4 gap-2">
              {SUPPORTED_PLATFORMS.map((p) => (
                <button key={p} type="button" disabled={isPlatformDisabled(p)} onClick={() => setFormData({...formData, platform: p})} className={`py-2.5 rounded-lg border text-sm font-medium capitalize transition-all ${isPlatformDisabled(p) ? 'bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50' : formData.platform === p ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-900 border-gray-800 text-gray-400 hover:bg-gray-800'}`}>{p}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t border-gray-800">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">{loading ? <Loader2 className="animate-spin w-4 h-4"/> : 'Create Lead'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- MODAL: CHAT DETAILS (Kept same) ---
const LeadDetailModal = ({ lead, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/client/leads/${lead.id}/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Failed to load chat", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, [lead.id]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" }); }, [history]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/client/leads/${lead.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ text: newMessage })
      });
      if (res.ok) { setNewMessage(''); fetchMessages(); }
    } catch (err) { console.error("Failed to send", err); } finally { setSending(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in-95 duration-200">
      <div className="relative w-full max-w-2xl bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="p-5 border-b border-gray-800 bg-gray-900/50 flex items-center justify-between backdrop-blur-md">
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
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-black/20">
          {loading ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-indigo-500 w-8 h-8"/></div> : history.length === 0 ? <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60"><MessageSquare className="w-12 h-12 mb-2" /><p>No conversation history yet.</p></div> : history.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${msg.sender === 'agent' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'}`}>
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
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800 bg-gray-900/80 backdrop-blur-md flex items-center gap-3">
           <div className="flex-1 relative group">
             <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={`Message via ${lead.platform}...`} className="w-full bg-black/50 border border-gray-700 rounded-xl pl-4 pr-12 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-gray-600" />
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false); // New state for Import Modal
  const [searchQuery, setSearchQuery] = useState("");

  const loadLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setLeads(data); }
    } catch (error) { console.error("Error loading leads:", error); } finally { setLoading(false); }
  };

  useEffect(() => { loadLeads(); }, []);

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div><h2 className="text-2xl font-bold text-white">Lead Data</h2><p className="text-gray-400 text-sm">Manage your prospect lists and conversation history.</p></div>
        <div className="flex gap-3">
          <Button variant="secondary" className="!py-2 !px-4 text-sm" onClick={() => setShowImportModal(true)}>
            <Upload className="w-4 h-4" /> Import CSV
          </Button>
          <Button variant="primary" className="!py-2 !px-4 text-sm" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" /> Add Lead
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden min-h-[500px] flex flex-col border-gray-800">
        <div className="p-4 border-b border-gray-800 bg-gray-900/30 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input type="text" placeholder="Search by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-gray-950 border border-gray-800 rounded-lg py-2.5 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder:text-gray-600 transition-all" />
          </div>
        </div>
        
        <div className="flex-1 overflow-x-auto">
          {loading ? <div className="flex flex-col items-center justify-center h-64 text-gray-500"><Loader2 className="animate-spin w-8 h-8 text-indigo-500 mb-4"/><p>Fetching leads...</p></div> : filteredLeads.length === 0 ? <div className="flex flex-col items-center justify-center h-64 text-gray-500 opacity-60"><Phone className="w-12 h-12 mb-3 stroke-1" /><p>No leads found. Add one manually or import a CSV.</p></div> : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-900/50 text-xs uppercase text-gray-500 font-medium sticky top-0 backdrop-blur-sm">
                <tr><th className="py-3 px-6">Lead Name</th><th className="py-3 px-6">Platform</th><th className="py-3 px-6">Contact Info</th><th className="py-3 px-6">Status</th><th className="py-3 px-6">Last Active</th><th className="py-3 px-6 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} onClick={() => setSelectedLead(lead)} className="hover:bg-indigo-500/5 transition-colors cursor-pointer group border-l-2 border-transparent hover:border-indigo-500">
                    <td className="py-4 px-6 text-white font-medium"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs text-gray-300 font-bold">{lead.name.substring(0,2).toUpperCase()}</div>{lead.name}</div></td>
                    <td className="py-4 px-6"><div className="flex items-center gap-2 text-gray-300 capitalize">{getPlatformIcon(lead.platform)}{lead.platform}</div></td>
                    <td className="py-4 px-6 text-gray-400"><div className="flex flex-col gap-0.5 text-xs">{lead.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3"/> {lead.email}</span>}{lead.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {lead.phone}</span>}{!lead.email && !lead.phone && <span className="italic opacity-50">No info</span>}</div></td>
                    <td className="py-4 px-6"><Badge status={lead.status} /></td>
                    <td className="py-4 px-6 text-gray-500"><div className="flex items-center gap-1.5 text-xs"><Clock className="w-3.5 h-3.5" /> {formatTimeAgo(lead.date)}</div></td>
                    <td className="py-4 px-6 text-right"><button className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-all"><MoreVertical className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* MODALS */}
      {selectedLead && <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}
      {showAddModal && <AddLeadModal onClose={() => setShowAddModal(false)} onSuccess={() => { loadLeads(); setShowAddModal(false); }} />}
      {showImportModal && <ImportModal onClose={() => setShowImportModal(false)} onSuccess={() => { loadLeads(); setShowImportModal(false); }} />}
    </div>
  );
};

export default LeadDataPage;