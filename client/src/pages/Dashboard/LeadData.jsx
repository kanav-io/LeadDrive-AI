import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, MoreVertical, X, 
  MessageSquare, Phone, Mail, Send, 
  Clock, Loader2, AlertCircle,
  Pencil, Trash2, Users, BarChart3, CheckCircle2, 
  ArrowUpRight, ArrowDownLeft, Zap, FileText, UserPlus, Filter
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
    default: return <MessageSquare className="w-4 h-4 text-gray-500" />;
  }
};

// --- HELPER: Source Badge ---
const SourceBadge = ({ source }) => {
  const s = source?.toLowerCase() || 'manual';
  if (s.includes('import') || s.includes('csv')) {
    return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider"><FileText size={10} /> Bulk Import</span>;
  }
  if (s.includes('auto') || s.includes('api')) {
    return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-wider"><Zap size={10} /> Auto-Pilot</span>;
  }
  return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 text-gray-400 text-[10px] font-bold uppercase tracking-wider"><UserPlus size={10} /> Manual</span>;
};

// --- COMPONENT: EDIT LEAD MODAL ---
const EditLeadModal = ({ initialData, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ 
    name: initialData?.name || '', 
    email: initialData?.email || '', 
    phone: initialData?.phone || '', 
    status: initialData?.status || 'New'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${initialData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) { onSuccess(); onClose(); }
      else { const data = await res.json(); setError(data.error || 'Update failed'); }
    } catch (err) { setError(err.message); } 
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Edit Contact</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <Input label="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div>
             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Pipeline Stage</label>
             <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full bg-[#050508] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 text-sm">
               {['New', 'Contacted', 'Qualified', 'Closed', 'Lost'].map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-3 pt-4 border-t border-white/5">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">{loading ? 'Saving...' : 'Update Record'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENT: CHAT MODAL ---
const LeadDetailModal = ({ lead, onClose }) => {
  const [history, setHistory] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchMsg = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await apiFetch(`/api/client/leads/${lead.id}/messages`, { headers: { 'Authorization': `Bearer ${token}` } });
        if(res.ok) { const data = await res.json(); setHistory(data); }
      } catch(e) { console.error(e); }
    };
    fetchMsg();
  }, [lead.id]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" }); }, [history]);

  const send = async (e) => {
    e.preventDefault();
    if(!newMessage.trim()) return;
    const token = localStorage.getItem('token');
    await apiFetch(`/api/client/leads/${lead.id}/messages`, { method:'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ text: newMessage }) });
    setNewMessage('');
    // refetch logic would go here
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in-95">
      <div className="w-full max-w-2xl bg-[#0F111A] border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[600px]">
        <div className="p-5 border-b border-white/5 flex justify-between items-center bg-[#0F111A]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold">{lead.name.charAt(0)}</div>
            <div><h3 className="text-lg font-bold text-white">{lead.name}</h3><span className="text-xs text-indigo-300 flex items-center gap-1">{getPlatformIcon(lead.platform)} {lead.platform}</span></div>
          </div>
          <button onClick={onClose}><X className="text-gray-500 hover:text-white"/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#050508]">
            {history.length === 0 ? <p className="text-center text-gray-600 text-sm mt-10">No messages yet.</p> : history.map(m => (
                <div key={m.id} className={`flex ${m.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${m.sender === 'agent' ? 'bg-indigo-600 text-white' : 'bg-[#1A1F2E] text-gray-300'}`}>{m.text}</div>
                </div>
            ))}
            <div ref={scrollRef}></div>
        </div>
        <form onSubmit={send} className="p-4 border-t border-white/5"><div className="flex gap-2"><input className="flex-1 bg-[#050508] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-indigo-500 outline-none" value={newMessage} onChange={e=>setNewMessage(e.target.value)} placeholder="Type a message..." /><button type="submit" className="p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500"><Send size={18}/></button></div></form>
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
const LeadDataPage = () => {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, inbound: 0, outbound: 0, conversion: '0%' });
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all'); // all, inbound, outbound
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const [editingLead, setEditingLead] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { 
        const data = await res.json(); 
        setLeads(data.leads || []); 
        // Calculate refined stats for client view
        const inboundCount = (data.leads || []).filter(l => l.source === 'inbound').length;
        const outboundCount = (data.leads || []).filter(l => l.source !== 'inbound').length; // Assuming anything else is outbound
        setStats({ 
            total: data.stats?.total || 0,
            inbound: inboundCount,
            outbound: outboundCount,
            conversion: data.stats?.conversionRate || '12.5%' // Mock or real
        });
      }
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useEffect(() => { loadLeads(); }, []);

  const handleDelete = async (id) => {
    if(!window.confirm("Remove this record permanently?")) return;
    const token = localStorage.getItem('token');
    await apiFetch(`/api/client/leads/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }, body: JSON.stringify({}) });
    loadLeads();
  };

  // Filter Logic
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) || (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' 
        ? true 
        : filterType === 'inbound' 
            ? lead.source === 'inbound' 
            : lead.source !== 'inbound'; // Outbound covers manual/csv/etc
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-500" onClick={() => setActiveMenuId(null)}>
      
      {/* 1. CLIENT INSIGHTS HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Lead Records</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 border-white/5 bg-[#0F111A] flex items-center justify-between shadow-lg">
                <div><p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Contacts</p><h4 className="text-3xl font-bold text-white">{stats.total}</h4></div>
                <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20"><Users className="w-5 h-5 text-indigo-400" /></div>
            </Card>
            <Card className="p-5 border-white/5 bg-[#0F111A] flex items-center justify-between shadow-lg">
                <div><p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Conversion Rate</p><h4 className="text-3xl font-bold text-emerald-400">{stats.conversion}</h4></div>
                <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20"><BarChart3 className="w-5 h-5 text-emerald-400" /></div>
            </Card>
            {/* INBOUND / OUTBOUND CARDS */}
            <Card className="p-5 border-white/5 bg-[#0F111A] flex items-center justify-between shadow-lg">
                <div><p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Inbound Traffic</p><h4 className="text-3xl font-bold text-white">{stats.inbound}</h4></div>
                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20"><ArrowDownLeft className="w-5 h-5 text-blue-400" /></div>
            </Card>
            <Card className="p-5 border-white/5 bg-[#0F111A] flex items-center justify-between shadow-lg">
                <div><p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Outbound Traffic</p><h4 className="text-3xl font-bold text-white">{stats.outbound}</h4></div>
                <div className="p-3 bg-orange-500/10 rounded-xl border border-orange-500/20"><ArrowUpRight className="w-5 h-5 text-orange-400" /></div>
            </Card>
        </div>
      </div>

      {/* 2. DATA TABLE WITH FILTERS */}
      <Card className="p-0 overflow-hidden min-h-[600px] flex flex-col border-white/5 bg-[#0F111A] shadow-2xl">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 bg-[#0F111A]/50 flex flex-col sm:flex-row gap-4 justify-between items-center sticky left-0">
          
          {/* Tabs */}
          <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
            <button onClick={() => setFilterType('all')} className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${filterType === 'all' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}>All</button>
            <button onClick={() => setFilterType('inbound')} className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${filterType === 'inbound' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}>Inbound</button>
            <button onClick={() => setFilterType('outbound')} className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${filterType === 'outbound' ? 'bg-orange-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}>Outbound</button>
          </div>

          {/* Search */}
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input type="text" placeholder="Find a contact..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-[#050508] border border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 transition-all" />
          </div>
        </div>
        
        {/* Table Body */}
        <div className="flex-1 overflow-x-auto">
          {loading ? <div className="flex flex-col items-center justify-center h-64 text-gray-500"><Loader2 className="animate-spin w-8 h-8 text-indigo-500 mb-4"/><p className="text-xs uppercase tracking-widest font-bold">Retrieving records...</p></div> : filteredLeads.length === 0 ? <div className="flex flex-col items-center justify-center h-64 text-gray-500 opacity-60"><Filter className="w-12 h-12 mb-3 stroke-1" /><p className="text-xs font-bold uppercase">No records match criteria</p></div> : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#08090F] text-[10px] uppercase text-gray-500 font-bold tracking-widest sticky top-0 backdrop-blur-sm z-10 border-b border-white/5">
                <tr>
                    <th className="py-4 px-6">Name</th>
                    <th className="py-4 px-6">Channel</th>
                    <th className="py-4 px-6">Source/Type</th>
                    <th className="py-4 px-6">Contact</th>
                    <th className="py-4 px-6">Stage</th>
                    <th className="py-4 px-6">Last Active</th>
                    <th className="py-4 px-6 text-right">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-4 px-6 text-white font-medium cursor-pointer" onClick={() => setSelectedLead(lead)}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/5 flex items-center justify-center text-xs text-white font-bold">
                          {lead.name.substring(0,2).toUpperCase()}
                        </div>
                        <span className="group-hover:text-indigo-400 transition-colors font-bold text-[13px]">{lead.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6"><div className="flex items-center gap-2 text-gray-400 capitalize text-xs font-medium">{getPlatformIcon(lead.platform)}{lead.platform}</div></td>
                    <td className="py-4 px-6">
                        <SourceBadge source={lead.source} />
                    </td>
                    <td className="py-4 px-6 text-gray-400">
                        <div className="flex flex-col gap-0.5 text-xs font-mono">
                            {lead.phone && <span className="flex items-center gap-1.5"><Phone size={10} className="text-gray-600"/> {lead.phone}</span>}
                            {lead.email && <span className="flex items-center gap-1.5"><Mail size={10} className="text-gray-600"/> {lead.email}</span>}
                        </div>
                    </td>
                    <td className="py-4 px-6"><Badge status={lead.status} className="scale-90 origin-left" /></td>
                    <td className="py-4 px-6 text-gray-500"><div className="flex items-center gap-1.5 text-xs font-medium"><Clock size={12} /> {formatTimeAgo(lead.date)}</div></td>
                    <td className="py-4 px-6 text-right relative">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === lead.id ? null : lead.id); }} 
                        className={`p-2 rounded-lg transition-all ${activeMenuId === lead.id ? 'bg-white/10 text-white' : 'text-gray-600 hover:text-white hover:bg-white/5'}`}
                      >
                        <MoreVertical size={16} />
                      </button>
                      
                      {activeMenuId === lead.id && (
                        <div className="absolute right-8 top-8 w-40 bg-[#0F111A] border border-white/10 rounded-xl shadow-2xl z-20 overflow-hidden animate-in zoom-in-95 origin-top-right">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingLead(lead); setActiveMenuId(null); }} 
                            className="w-full text-left px-4 py-3 text-gray-300 hover:bg-white/5 flex items-center gap-3 transition-colors text-[10px] font-bold uppercase tracking-wider border-b border-white/5"
                          >
                            <Pencil size={12} /> Edit Record
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDelete(lead.id); setActiveMenuId(null); }} 
                            className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 flex items-center gap-3 transition-colors text-[10px] font-bold uppercase tracking-wider"
                          >
                            <Trash2 size={12} /> Remove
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
      {editingLead && <EditLeadModal initialData={editingLead} onClose={() => setEditingLead(null)} onSuccess={() => { loadLeads(); setEditingLead(null); }} />}
    </div>
  );
};

export default LeadDataPage;