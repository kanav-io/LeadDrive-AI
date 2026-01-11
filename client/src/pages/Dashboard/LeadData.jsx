import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, X, 
  MessageSquare, Phone, Mail, Send, 
  Clock, Loader2, Users, BarChart3, 
  ArrowUpRight, ArrowDownLeft, Zap, FileText, UserPlus, Filter,
  AlertTriangle, Trash2, Smartphone, ArrowLeft, Activity // 🟢 Added Activity Icon
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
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

// --- HELPER: Exact Brand SVG Logos ---
const getPlatformIcon = (platform) => {
  const p = platform?.toLowerCase();
  const iconMap = {
    whatsapp: (
      <svg className="w-3 h-3 md:w-4 md:h-4 fill-[#25D366]" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
      </svg>
    ),
    instagram: (
      <svg className="w-3 h-3 md:w-4 md:h-4 fill-[#E4405F]" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12s.014 3.667.072 4.947c.2 4.358 2.618 6.78 6.98 6.981 1.281.058 1.689.072 4.948.072s3.667-.014 4.947-.072c4.351-.2 6.78-2.618 6.981-6.98.058-1.281.072-1.689.072-4.948s-.014-3.667-.072-4.947c-.2-4.352-2.618-6.78-6.981-6.981C15.667.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
      </svg>
    ),
    telegram: (
      <svg className="w-3 h-3 md:w-4 md:h-4 fill-[#0088cc]" viewBox="0 0 24 24">
        <path d="M11.944 0C5.347 0 0 5.347 0 11.944c0 6.597 5.347 11.944 11.944 11.944 6.597 0 11.944-5.347 11.944-11.944C23.888 5.347 18.541 0 11.944 0zm5.836 8.303l-1.996 9.412c-.151.67-.547.834-1.109.52l-3.041-2.241-1.467 1.412c-.162.162-.298.298-.611.298l.218-3.095 5.632-5.087c.245-.218-.054-.339-.378-.124L8.411 14.1l-3.001-.937c-.652-.204-.666-.652.136-.964l11.722-4.517c.543-.204.991.111.676.621z"/>
      </svg>
    ),
    email: <Mail className="w-3 h-3 md:w-4 md:h-4 text-[#EA4335]" />,
    sms: <Smartphone className="w-3 h-3 md:w-4 md:h-4 text-[#34B7F1]" />,
  };
  return iconMap[p] || <MessageSquare className="w-3 h-3 md:w-4 md:h-4 text-gray-500" />;
};

// --- HELPER: Background Blobs ---
const GradientBlob = ({ className }) => (
  <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#d946ef] ${className}`} />
);

// --- HELPER: Source Badge ---
const SourceBadge = ({ source }) => {
  const s = source?.toLowerCase() || 'manual';
  if (s.includes('import')) return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider"><FileText size={10} /> Bulk</span>;
  if (s.includes('auto')) return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-wider"><Zap size={10} /> Auto</span>;
  return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 text-gray-400 text-[10px] font-bold uppercase tracking-wider"><UserPlus size={10} /> Manual</span>;
};

// --- COMPONENT: DELETE CONFIRMATION MODAL ---
const DeleteConfirmationModal = ({ lead, onClose, onConfirm, loading }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
    <div className="bg-[#0F111A] border border-red-500/20 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
      <div className="flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Delete Lead?</h3>
        <p className="text-sm text-gray-400 mb-6 leading-relaxed">
          Remove <span className="text-white font-bold">{lead.name}</span>? This cannot be undone.
        </p>
        <div className="flex gap-3 w-full">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={loading}>Cancel</Button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 bg-red-600 hover:bg-red-500 text-white text-sm font-bold rounded-xl py-3 transition-colors flex items-center justify-center gap-2 shadow-lg">
            {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4"/>}
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  </div>
);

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
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full h-[100dvh] md:h-auto md:max-h-[85vh] md:max-w-2xl bg-[#0F111A] border-t md:border border-white/10 md:rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 md:zoom-in-95 duration-300">
        <div className="p-4 border-b border-white/5 bg-[#0F111A]/90 flex items-center justify-between backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onClose} className="md:hidden p-1 -ml-1 text-gray-400 hover:text-white"><ArrowLeft className="w-6 h-6" /></button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center text-sm font-bold text-white shadow-inner border border-white/10 shrink-0">
              {lead.name.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white mb-1 truncate">{lead.name}</h3>
              <div className="flex items-center gap-2 text-[10px] text-gray-400">
                <span className="flex items-center gap-1 capitalize text-indigo-300">
                  {getPlatformIcon(lead.platform)} {lead.platform}
                </span>
                <span className="opacity-40">•</span>
                <Badge status={lead.status} />
              </div>
            </div>
          </div>
          <button onClick={onClose} className="hidden md:block p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#050508] scrollbar-thin scrollbar-thumb-white/10">
          {loading ? (
            <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-indigo-500 w-8 h-8"/></div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-60"><MessageSquare className="w-12 h-12 mb-2 stroke-1" /><p className="text-sm">No history.</p></div>
          ) : (
            history.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${msg.sender === 'agent' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-[#1A1F2E] text-gray-200 rounded-bl-none border border-white/5'}`}>
                  <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1 flex items-center gap-2 font-medium">
                    <span>{msg.sender === 'agent' ? 'Agent' : lead.name}</span>
                    <span>•</span>
                    <span>{msg.time}</span>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef}></div>
        </div>
        <div className="p-3 border-t border-white/5 bg-[#0F111A] shrink-0 pb-safe">
          <form onSubmit={handleSendMessage} className="relative group w-full">
            <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={`Message via ${lead.platform}...`} className="w-full bg-[#050508] border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all placeholder:text-gray-600" />
            <button type="submit" disabled={sending || !newMessage.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 rounded-lg text-white disabled:opacity-50 hover:bg-indigo-500 transition-colors shadow-lg">
              {sending ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
const LeadDataPage = () => {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, inbound: 0, outbound: 0, conversion: '0%' });
  const [isSyncing, setIsSyncing] = useState(true); 
  const [loading, setLoading] = useState(false); 
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const [leadToDelete, setLeadToDelete] = useState(null); 

  const loadLeads = async (isInitial = false) => {
    if (isInitial) setIsSyncing(true);
    else setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/leads', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) { 
        const data = await res.json(); 
        setLeads(data.leads || []); 
        const inboundCount = (data.leads || []).filter(l => l.source === 'inbound').length;
        const outboundCount = (data.leads || []).filter(l => l.source !== 'inbound').length;
        setStats({ total: data.stats?.total || 0, inbound: inboundCount, outbound: outboundCount, conversion: data.stats?.conversionRate || '0%' });
      }
    } catch (error) { console.error(error); } 
    finally { if (isInitial) setTimeout(() => setIsSyncing(false), 800); else setLoading(false); }
  };

  useEffect(() => { loadLeads(true); }, []);

  const confirmDelete = async () => {
    if(!leadToDelete) return;
    setLoading(true); 
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/client/leads/${leadToDelete.id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({}) });
      if (res.ok) loadLeads(false);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); setLeadToDelete(null); }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' ? true : filterType === 'inbound' ? lead.source === 'inbound' : lead.source !== 'inbound';
    return matchesSearch && matchesType;
  });

  if (isSyncing) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white">
        <GradientBlob className="w-full h-full animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
           <Users className="w-12 h-12 text-white/20" />
           <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Loading Records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-10 font-sans animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. HEADER & STATS */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 tracking-tight px-4 md:px-0">Lead Database</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-4 md:px-0">
            <Card className="p-4 bg-[#0F111A] border-white/5 flex flex-col justify-between shadow-lg">
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Leads</p>
                <div className="flex justify-between items-end"><h4 className="text-2xl font-bold text-white">{stats.total}</h4><Users className="w-4 h-4 text-indigo-400 opacity-50" /></div>
            </Card>
            <Card className="p-4 bg-[#0F111A] border-white/5 flex flex-col justify-between shadow-lg">
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Success Rate</p>
                <div className="flex justify-between items-end"><h4 className="text-2xl font-bold text-emerald-400">{stats.conversion}</h4><BarChart3 className="w-4 h-4 text-emerald-400 opacity-50" /></div>
            </Card>
            <Card className="p-4 bg-[#0F111A] border-white/5 flex flex-col justify-between shadow-lg hidden md:flex">
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Incoming Leads</p>
                <div className="flex justify-between items-end"><h4 className="text-2xl font-bold text-white">{stats.inbound}</h4><ArrowDownLeft className="w-4 h-4 text-blue-400 opacity-50" /></div>
            </Card>
            <Card className="p-4 bg-[#0F111A] border-white/5 flex flex-col justify-between shadow-lg hidden md:flex">
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Outreach Leads</p>
                <div className="flex justify-between items-end"><h4 className="text-2xl font-bold text-white">{stats.outbound}</h4><ArrowUpRight className="w-4 h-4 text-orange-400 opacity-50" /></div>
            </Card>
        </div>
      </div>

      {/* 2. FILTERS & SEARCH */}
      <div className="px-4 md:px-0">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input type="text" placeholder="Search leads..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-[#0F111A] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 transition-all" />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
             {['all', 'inbound', 'outbound'].map(type => (
               <button 
                 key={type} 
                 onClick={() => setFilterType(type)} 
                 className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide border transition-all whitespace-nowrap ${filterType === type ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-[#0F111A] text-gray-400 border-white/5 hover:text-white'}`}
               >
                 {type === 'all' ? 'All' : type === 'inbound' ? 'Incoming' : 'Outreach'}
               </button>
             ))}
          </div>
        </div>
      </div>
      
      {/* 3. CONTENT AREA */}
      {filteredLeads.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4 animate-in fade-in zoom-in duration-500">
          
          {/* Part 1: The Original No Leads Found */}
          <div className="flex flex-col items-center justify-center text-gray-500 mb-8 opacity-80">
             <Filter className="w-12 h-12 mb-3 opacity-50" />
             <h3 className="text-lg font-bold text-white">No Leads Found</h3>
             <p className="text-sm text-gray-500">Try adjusting your filters or search.</p>
          </div>

          {/* Part 2: The Overview Style Footer */}
          <div className="w-full max-w-lg text-center py-8 border-t border-white/5 relative mt-4">
             <div className="absolute left-1/2 -top-3 -translate-x-1/2 bg-[#050508] px-4 text-gray-500">
               <Activity size={20} />
             </div>
             <h3 className="text-gray-400 text-sm font-medium">
               Once you go live, incoming leads appear here automatically.
             </h3>
             <p className="text-gray-600 text-xs mt-1">
               We update this list instantly when new messages arrive.
             </p>
          </div>

        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <Card className="hidden md:block p-0 overflow-hidden min-h-[500px] border-white/5 bg-[#0F111A] shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#08090F] text-[10px] uppercase text-gray-500 font-bold tracking-widest border-b border-white/5">
                <tr>
                    <th className="py-4 px-6">Name</th>
                    <th className="py-4 px-6">Channel</th>
                    <th className="py-4 px-6">Source</th>
                    <th className="py-4 px-6">Contact</th>
                    <th className="py-4 px-6">Stage</th>
                    <th className="py-4 px-6 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-4 px-6 text-white font-medium cursor-pointer" onClick={() => setSelectedLead(lead)}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/5 flex items-center justify-center text-xs text-white font-bold">{lead.name.substring(0,2).toUpperCase()}</div>
                        <span className="group-hover:text-indigo-400 transition-colors font-bold text-[13px]">{lead.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6"><div className="flex items-center gap-2 text-gray-400 capitalize text-xs font-medium">{getPlatformIcon(lead.platform)}{lead.platform}</div></td>
                    <td className="py-4 px-6"><SourceBadge source={lead.source} /></td>
                    <td className="py-4 px-6 text-gray-400 text-xs font-mono">
                       <div className="flex flex-col gap-1">
                          {lead.leadContact && typeof lead.leadContact === 'object' ? Object.values(lead.leadContact).map((value, i) => value ? <span key={i} className="truncate max-w-[150px]">{value}</span> : null) : <span>-</span>}
                       </div>
                    </td>
                    <td className="py-4 px-6"><Badge status={lead.status} className="scale-90 origin-left" /></td>
                    <td className="py-4 px-6 text-right">
                      <button onClick={(e) => { e.stopPropagation(); setLeadToDelete(lead); }} className="p-2 text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* MOBILE LIST */}
          <div className="md:hidden space-y-3 px-4">
             {filteredLeads.map((lead) => (
                <div key={lead.id} onClick={() => setSelectedLead(lead)} className="bg-[#0F111A] border border-white/5 rounded-2xl p-4 active:scale-[0.98] transition-transform">
                   <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-3">
                         <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/5 flex items-center justify-center text-sm text-white font-bold">{lead.name.substring(0,2).toUpperCase()}</div>
                         <div>
                            <h4 className="text-white font-bold text-sm leading-tight">{lead.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                                <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase tracking-wide font-semibold">{getPlatformIcon(lead.platform)} {lead.platform}</div>
                                <span className="text-gray-600 text-[10px]">•</span>
                                <span className="text-gray-500 text-[10px]">{formatTimeAgo(lead.date)}</span>
                            </div>
                         </div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); setLeadToDelete(lead); }} className="p-2 text-red-500/60 active:text-red-500"><Trash2 size={18} /></button>
                   </div>
                   <div className="flex items-center justify-between pt-3 border-t border-white/5">
                      <Badge status={lead.status} />
                      <button onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }} className="px-3 py-1.5 bg-indigo-600 rounded-lg text-white text-xs font-bold">Chat</button>
                   </div>
                </div>
             ))}
          </div>
        </>
      )}

      {/* MODALS */}
      {selectedLead && <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}
      {leadToDelete && <DeleteConfirmationModal lead={leadToDelete} onClose={() => setLeadToDelete(null)} onConfirm={confirmDelete} loading={loading} />}
    </div>
  );
};

export default LeadDataPage;