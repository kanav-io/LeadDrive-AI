import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, Wallet, Zap, Target, TrendingUp, 
  CheckCircle2, Clock, Loader2, Download,
  MessageSquare 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import Card from '../../components/ui/Card';
import { apiFetch } from '../../utils/api';

const PLATFORM_COLORS = {
  WhatsApp: '#22c55e', 
  Email: '#f97316',    
  Sms: '#3b82f6',      
  Telegram: '#0ea5e9'  
};

const OverviewPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d'); 

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true); 
      try {
        const token = localStorage.getItem('token');
        const res = await apiFetch(`/api/client/overview?range=${timeRange}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (err) {
        console.error("Failed to load overview", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, [timeRange]);

  // --- HANDLE CSV DOWNLOAD ---
  const handleDownload = () => {
    if (!metrics) return;

    // 1. Prepare Data Rows
    const rows = [
      ["Report Type", "Agent Overview"],
      ["Date Range", timeRange],
      ["Generated At", new Date().toLocaleString()],
      [], // Empty row
      ["KPI Summary"],
      ["Total Leads", metrics.totalLeads],
      ["Messages Sent", metrics.totalMessagesSent],
      [],
      ["Pipeline Breakdown"],
      ["Status", "Count"],
      ...metrics.statusBreakdown.map(s => [s.status, s.count]),
      [],
      ["Platform Mix"],
      ["Platform", "Volume"],
      ...metrics.platformDistribution.map(p => [p.name, p.value])
    ];

    // 2. Convert to CSV String
    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");

    // 3. Trigger Browser Download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `agent_report_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !metrics) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
        <Loader2 className="animate-spin w-10 h-10 text-indigo-500 mb-4"/>
        <p className="text-sm font-medium animate-pulse">Syncing Agent Data...</p>
      </div>
    );
  }

  // --- DATA PREP ---
  const totalLeads = metrics?.totalLeads || 0;
  const totalMessages = metrics?.totalMessagesSent || 0;
  
  const getStatusCount = (status) => metrics?.statusBreakdown?.find(s => s.status?.toLowerCase() === status.toLowerCase())?.count || 0;
  const newCount = getStatusCount('New');
  const contactedCount = totalLeads - newCount; 
  const qualifiedCount = getStatusCount('Qualified');
  const closedCount = getStatusCount('Closed');

  const funnelData = [
    { name: 'Total Leads', value: totalLeads, fill: '#4f46e5' },
    { name: 'Contacted', value: contactedCount, fill: '#6366f1' },
    { name: 'Qualified', value: qualifiedCount, fill: '#818cf8' },
    { name: 'Closed', value: closedCount, fill: '#a5b4fc' },
  ];

  const chartData = metrics?.engagementTrends?.length > 0 
    ? metrics.engagementTrends 
    : [{ name: 'Today', replies: 0 }];

  const platformData = metrics?.platformDistribution?.map(p => ({
    name: p.name,
    value: p.value,
    color: PLATFORM_COLORS[p.name] || '#6366f1'
  })) || [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Command Center</h2>
          <p className="text-gray-400 text-sm">Real-time insights on your agent's performance.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-zinc-900/80 p-1 rounded-lg border border-white/5 backdrop-blur-sm">
          {['7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                timeRange === range 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : 'Last 3 Months'}
            </button>
          ))}
          <div className="w-px h-4 bg-white/10 mx-1"></div>
          
          {/* DOWNLOAD BUTTON */}
          <button 
            onClick={handleDownload}
            className="p-1.5 text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-md"
            title="Download CSV Report"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard 
          title="Total Pipeline" 
          value={totalLeads} 
          icon={Target} 
          trend="Live" 
          trendColor="text-emerald-400" 
          sub="Active Leads"
        />
        <KPICard 
          title="Outreach Velocity" 
          value={totalMessages} 
          icon={Zap} 
          trend="Live" 
          trendColor="text-emerald-400" 
          sub="Messages Sent" 
          iconColor="text-amber-400"
        />
        <KPICard 
          title="Qualified Leads" 
          value={qualifiedCount} 
          icon={CheckCircle2} 
          trend={`${totalLeads > 0 ? ((qualifiedCount/totalLeads)*100).toFixed(1) : 0}%`} 
          trendColor="text-purple-400" 
          sub="Conversion Rate" 
          iconColor="text-purple-400"
        />
        {/* --- UPDATED REVENUE CARD (RUPEES) --- */}
        <KPICard 
          title="Est. Savings" 
          value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalMessages * 40)} 
          icon={Wallet} 
          trend="Est." 
          trendColor="text-gray-400" 
          sub="vs Manual Labor" 
          iconColor="text-emerald-400"
        />
      </div>

      {/* CHART ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 min-h-[350px] flex flex-col relative overflow-hidden border-gray-800 bg-gray-900/30">
          <div className="flex justify-between items-start mb-6 z-10">
            <div>
              <h3 className="text-lg font-bold text-white">Engagement Activity</h3>
              <p className="text-xs text-gray-500">Message volume over selected period</p>
            </div>
          </div>
          <div className="flex-1 w-full h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorReplies" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                <Area type="monotone" dataKey="replies" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorReplies)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col min-h-[350px] border-gray-800 bg-gray-900/30">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white">Channel Mix</h3>
            <p className="text-xs text-gray-500">Where are leads coming from?</p>
          </div>
          <div className="flex-1 relative">
            {platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={platformData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {platformData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500 text-sm">No data available</div>
            )}
          </div>
          <div className="mt-4 space-y-2">
             {platformData.map(p => (
               <div key={p.name} className="flex justify-between text-sm">
                 <div className="flex items-center gap-2 text-gray-300">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} /> {p.name}
                 </div>
                 <div className="font-medium text-white">{p.value}</div>
               </div>
             ))}
          </div>
        </Card>
      </div>

      {/* BOTTOM ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-gray-800 bg-gray-900/30">
           <div className="mb-6">
             <h3 className="text-lg font-bold text-white">Pipeline Funnel</h3>
             <p className="text-xs text-gray-500">Lead progression stages</p>
           </div>
           <div className="space-y-5">
             {funnelData.map((stage) => {
               const max = funnelData[0].value || 1; 
               const percent = Math.round((stage.value / max) * 100);
               return (
                 <div key={stage.name}>
                   <div className="flex justify-between text-xs text-gray-300 mb-1.5">
                     <span className="font-medium">{stage.name}</span>
                     <span className="text-white">{stage.value}</span>
                   </div>
                   <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${percent}%`, backgroundColor: stage.fill }} />
                   </div>
                 </div>
               );
             })}
           </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col border-gray-800 bg-gray-900/30">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white">Live Activity Feed</h3>
            <p className="text-xs text-gray-500">Real-time interactions from all channels</p>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-2 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
            {metrics?.recentActivity?.length === 0 ? (
               <div className="text-center text-gray-500 py-8 text-sm flex flex-col items-center">
                 <MessageSquare className="w-8 h-8 mb-2 opacity-20"/>
                 No recent activity detected.
               </div>
            ) : (
              metrics?.recentActivity?.map((act, idx) => (
                <div key={idx} className="flex gap-4 p-3 rounded-xl bg-black/20 hover:bg-white/5 transition-colors border border-white/5 group">
                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${act.role === 'agent' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="text-sm text-white font-medium truncate">
                        {act.role === 'agent' ? <span className="text-indigo-300">AI Agent</span> : act.leadName}
                      </p>
                      <span className="text-[10px] text-gray-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(act.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1 group-hover:text-gray-300 transition-colors">{act.content}</p>
                    <p className="text-[10px] text-gray-600 mt-1 capitalize">{act.platform}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon: Icon, trend, trendColor, sub, iconColor = "text-indigo-400" }) => (
  <Card className="p-5 relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-300 border-gray-800 bg-gray-900/30">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-300">
      <Icon className={`w-12 h-12 ${iconColor}`} />
    </div>
    <div className="text-gray-400 text-sm font-medium mb-1">{title}</div>
    <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
    <div className="flex items-center gap-2 mt-3">
       <span className={`text-xs font-bold ${trendColor} bg-white/5 px-1.5 py-0.5 rounded flex items-center gap-1`}>
         <TrendingUp className="w-3 h-3" /> {trend}
       </span>
       <span className="text-[10px] text-gray-600 uppercase tracking-wider">{sub}</span>
    </div>
  </Card>
);

export default OverviewPage;