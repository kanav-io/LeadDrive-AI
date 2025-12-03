import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Upload, 
  Plus, 
  MoreVertical, 
  X, 
  MessageSquare, 
  Phone, 
  User, 
  Calendar,
  Clock,
  Send
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

// --- MOCK DATABASE SERVICES ---

// Simulating an API call to fetch leads
const fetchLeadsFromDB = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, name: "Sarah Connor", co: "Skynet Inc", status: "New", src: "LinkedIn", date: "2 mins ago", email: "sarah@skynet.com" },
        { id: 2, name: "John Wick", co: "Continental LLC", status: "Contacted", src: "CSV Import", date: "1 hour ago", email: "j.wick@continental.com" },
        { id: 3, name: "Tony Stark", co: "Stark Ind", status: "Calling", src: "Manual", date: "Just now", email: "tony@stark.com" },
        { id: 4, name: "Bruce Wayne", co: "Wayne Ent", status: "Idle", src: "Web", date: "Yesterday", email: "bruce@wayne.com" },
        { id: 5, name: "Diana Prince", co: "Themyscira", status: "New", src: "LinkedIn", date: "3 days ago", email: "diana@amazon.com" },
      ]);
    }, 800); // Simulate network delay
  });
};

// Simulating fetching chat history for a specific lead
const fetchChatHistory = async (leadId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, sender: 'agent', text: "Hi, this is Alex from AgentX. I noticed you're scaling your sales team.", time: "10:00 AM" },
        { id: 2, sender: 'lead', text: "Yes, we are looking for automation tools.", time: "10:05 AM" },
        { id: 3, sender: 'agent', text: "Great! Our AI agents can handle initial outreach for you. Do you have 5 mins to chat?", time: "10:06 AM" },
        { id: 4, sender: 'lead', text: "Maybe later this afternoon.", time: "10:10 AM" },
        { id: 5, sender: 'agent', text: "Understood. I'll give you a call at 3 PM. Thanks!", time: "10:11 AM" },
      ]);
    }, 600);
  });
};

// --- CHAT MODAL COMPONENT ---

const LeadDetailModal = ({ lead, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Fetch conversation when modal opens
    setLoading(true);
    fetchChatHistory(lead.id).then((data) => {
      setHistory(data);
      setLoading(false);
    });
  }, [lead.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blurred Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-800 bg-gray-900/50 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-lg font-bold text-white shadow-lg">
              {lead.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{lead.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span>{lead.co}</span>
                <span>•</span>
                <Badge status={lead.status} />
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-black/40">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
            </div>
          ) : (
            history.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                  msg.sender === 'agent' 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-gray-800 text-gray-200 rounded-bl-none'
                }`}>
                  <div className="text-xs opacity-70 mb-1 flex items-center gap-1">
                    {msg.sender === 'agent' ? 'Agent AI' : lead.name} • {msg.time}
                  </div>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef}></div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-800 bg-gray-900/50 flex items-center gap-3">
           <div className="flex-1 relative">
             <input 
              type="text" 
              placeholder="Inject message into conversation..." 
              className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-4 pr-10 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
              disabled
             />
             <Send className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
           </div>
           <Button variant="secondary" className="!py-2">
             <Phone className="w-4 h-4" /> Take Over
           </Button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE COMPONENT ---

const LeadDataPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch leads on mount
  useEffect(() => {
    const loadLeads = async () => {
      const data = await fetchLeadsFromDB();
      setLeads(data);
      setLoading(false);
    };
    loadLeads();
  }, []);

  // Filter leads logic
  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.co.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Lead Data</h2>
          <p className="text-gray-400 text-sm">Manage your prospect lists and data sources.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="!py-2 !px-4 text-sm">
            <Upload className="w-4 h-4" /> Import CSV
          </Button>
          <Button variant="primary" className="!py-2 !px-4 text-sm">
            <Plus className="w-4 h-4" /> Add Lead Manually
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden min-h-[400px] flex flex-col">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-white/5 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search leads by name or company..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-950/50 border border-gray-800 rounded-lg py-2 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400 ml-auto">
            <Calendar className="w-4 h-4" /> Last 30 Days
          </div>
        </div>
        
        {/* Table Content */}
        <div className="flex-1 overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-4"></div>
              <p>Fetching leads from database...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-900/50 text-xs uppercase text-gray-500 font-medium sticky top-0">
                <tr>
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Company</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Source</th>
                  <th className="py-3 px-6">Last Contact</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-sm">
                {filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    onClick={() => setSelectedLead(lead)}
                    className="hover:bg-indigo-500/5 transition-colors cursor-pointer group border-l-2 border-transparent hover:border-indigo-500"
                  >
                    <td className="py-4 px-6 text-white font-medium flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-300">
                        {lead.name.substring(0,2).toUpperCase()}
                      </div>
                      {lead.name}
                    </td>
                    <td className="py-4 px-6 text-gray-400">{lead.co}</td>
                    <td className="py-4 px-6"><Badge status={lead.status} /></td>
                    <td className="py-4 px-6 text-gray-400">{lead.src}</td>
                    <td className="py-4 px-6 text-gray-500 flex items-center gap-2">
                      <Clock className="w-3 h-3" /> {lead.date}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button className="text-gray-500 hover:text-white p-1 rounded hover:bg-white/10 transition-all">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination Footer */}
        {!loading && (
          <div className="p-4 border-t border-white/5 text-xs text-gray-500 flex justify-between items-center">
            <span>Showing {filteredLeads.length} of {leads.length} leads</span>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-gray-900 border border-gray-800 rounded hover:text-white disabled:opacity-50">Prev</button>
              <button className="px-3 py-1 bg-gray-900 border border-gray-800 rounded hover:text-white">Next</button>
            </div>
          </div>
        )}
      </Card>

      {/* Render Modal if a lead is selected */}
      {selectedLead && (
        <LeadDetailModal 
          lead={selectedLead} 
          onClose={() => setSelectedLead(null)} 
        />
      )}
    </div>
  );
};

export default LeadDataPage;