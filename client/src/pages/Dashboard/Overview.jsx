import React, { useState, useEffect } from 'react';
import {
  ArrowRight, Wallet, Zap, Target, TrendingUp,
  CheckCircle2, Clock, Download,
  MessageSquare, BarChart3, Plug, UploadCloud, Smartphone,
  Activity, IndianRupee
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import Card from '../../components/ui/Card';
import { apiFetch } from '../../utils/api';

const PLATFORM_COLORS = {
  WhatsApp: '#22c55e',
  Email: '#f97316',
  Sms: '#3b82f6',
  Telegram: '#0ea5e9',
  Instagram: '#d946ef'
};

const loadImage = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = url;
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
  });
};

const OverviewPage = ({ onNavigate }) => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    const fetchOverview = async () => {
      if (!metrics) setLoading(true);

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
        setTimeout(() => setLoading(false), 800);
      }
    };
    fetchOverview();
  }, [timeRange]);

  const getStatusCount = (status) => 
    metrics?.statusBreakdown?.find(s => s.status?.toLowerCase() === status.toLowerCase())?.count || 0;

  const handleDownload = async () => {
    if (!metrics) return;

    const doc = new jsPDF();
    const today = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', month: 'long', day: 'numeric' 
    });

    doc.setFillColor(15, 17, 26); 
    doc.rect(0, 0, 210, 45, 'F');

    try {
      const logo = await loadImage('/icon.png'); 
      doc.addImage(logo, 'PNG', 14, 12, 12, 12); 
      
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("Kwalify.AI", 30, 20); 
    } catch (e) {
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("Kwalify.AI", 14, 20);
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(156, 163, 175); 
    doc.text("Automated Enterprise Report", 14, 32);

    doc.setFontSize(10);
    doc.text(`Generated: ${today}`, 195, 20, { align: 'right' });
    doc.setTextColor(99, 102, 241); 
    doc.text(`Range: Last ${timeRange.replace('d', ' Days')}`, 195, 26, { align: 'right' });

    let yPos = 55;

    doc.setDrawColor(229, 231, 235); 
    doc.setFillColor(249, 250, 251); 
    doc.roundedRect(14, yPos, 182, 35, 3, 3, 'FD');

    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39); 
    doc.text("Performance Snapshot", 20, yPos + 10);

    const totalLeads = metrics.totalLeads || 0;
    const totalMsgs = metrics.totalMessagesSent || 0;
    const qualified = getStatusCount('Qualified');
    const estSavings = `Rs. ${(totalMsgs * 40).toLocaleString()}`; // PDF Fallback text

    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128); 
    doc.text("TOTAL CUSTOMERS", 20, yPos + 22);
    doc.text("MESSAGES SENT", 65, yPos + 22);
    doc.text("QUALIFIED LEADS", 110, yPos + 22);
    doc.text("EST. SAVINGS", 155, yPos + 22);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 17, 26); 
    doc.text(totalLeads.toString(), 20, yPos + 30);
    doc.text(totalMsgs.toString(), 65, yPos + 30);
    doc.text(qualified.toString(), 110, yPos + 30);
    doc.setTextColor(16, 185, 129); 
    doc.text(estSavings, 155, yPos + 30);

    yPos += 45;

    doc.setFontSize(12);
    doc.setTextColor(17, 24, 39);
    doc.text("Channel Activity", 14, yPos);
    yPos += 5;

    const platformRows = metrics.platformDistribution?.map(p => [
      p.name, 
      p.value, 
      `${((p.value / totalLeads) * 100).toFixed(1)}%`
    ]) || [];

    autoTable(doc, {
      startY: yPos,
      head: [['CHANNEL', 'VOLUME', 'SHARE']],
      body: platformRows.length ? platformRows : [['No Data', '-', '-']],
      theme: 'grid',
      headStyles: { 
        fillColor: [255, 255, 255], 
        textColor: [107, 114, 128], 
        fontStyle: 'bold', 
        lineWidth: 0, 
        borderBottomWidth: 1, 
        borderColor: [229, 231, 235] 
      },
      styles: { 
        fillColor: [255, 255, 255], 
        textColor: [55, 65, 81], 
        fontSize: 10, 
        cellPadding: 6 
      },
      columnStyles: {
        0: { fontStyle: 'bold' },
        2: { halign: 'right' }
      }
    });

    yPos = doc.lastAutoTable.finalY + 15;

    doc.setFontSize(12);
    doc.setTextColor(17, 24, 39);
    doc.text("Recent Interaction Log", 14, yPos);
    yPos += 5;

    const activityRows = metrics.recentActivity?.slice(0, 15).map(act => [
      new Date(act.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      act.role === 'agent' ? 'AI Agent' : (act.leadName || 'User'),
      act.platform,
      act.content?.substring(0, 60) + (act.content?.length > 60 ? '...' : '')
    ]) || [];

    autoTable(doc, {
      startY: yPos,
      head: [['TIME', 'ACTOR', 'PLATFORM', 'MESSAGE']],
      body: activityRows.length ? activityRows : [['-', '-', '-', 'No recent activity']],
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241], textColor: 255 }, 
      styles: { fontSize: 9, cellPadding: 4 },
      alternateRowStyles: { fillColor: [249, 250, 251] },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for(let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      doc.setDrawColor(229, 231, 235);
      doc.line(14, 280, 196, 280);

      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(`Kwalify.AI Enterprise System`, 14, 288);
      doc.text(`Confidential & Proprietary`, 105, 288, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 196, 288, { align: 'right' });
    }

    doc.save(`Kwalify_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const GradientBlob = ({ className }) => (
    <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#d946ef] ${className}`} />
  );

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center relative font-sans text-white">
        <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <BarChart3 className="w-12 h-12 text-white/20" />
          <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing Dashboard...</p>
        </div>
      </div>
    );
  }

  const totalLeads = metrics?.totalLeads || 0;
  const totalMessages = metrics?.totalMessagesSent || 0;

  const showZeroState = totalLeads === 0;

  const newCount = getStatusCount('New');
  const contactedCount = totalLeads - newCount;
  const qualifiedCount = getStatusCount('Qualified');
  const closedCount = getStatusCount('Closed');

  const funnelData = [
    { name: 'Total Customers', value: totalLeads, fill: '#4f46e5' },
    { name: 'Contacted', value: contactedCount, fill: '#6366f1' },
    { name: 'Interested', value: qualifiedCount, fill: '#818cf8' },
    { name: 'Sold', value: closedCount, fill: '#a5b4fc' },
  ];

  const getColor = (name) => {
    if (!name) return '#6366f1';
    const key = Object.keys(PLATFORM_COLORS).find(k => k.toLowerCase() === name.toLowerCase());
    return PLATFORM_COLORS[key] || '#6366f1';
  };

  const chartData = metrics?.engagementTrends?.length > 0 ? metrics.engagementTrends : [{ name: 'Today', replies: 0 }];
  const platformData = metrics?.platformDistribution?.map(p => ({ 
    name: p.name, 
    value: p.value, 
    color: getColor(p.name) 
  })) || [];

  return (
    <div className="space-y-6 pb-10">

      <style>{`
        @keyframes silkyRise {
          0% { opacity: 0; transform: translateY(30px) scale(0.99); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-silky { animation: silkyRise 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
        .delay-100 { animation-delay: 0.2s; }
        .delay-200 { animation-delay: 0.4s; }
        .delay-300 { animation-delay: 0.6s; }
      `}</style>

      <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-silky">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {showZeroState ? "Welcome to Kwalify" : "Business Overview"}
          </h2>
          <p className="text-gray-400 text-sm">
            {showZeroState ? "Let's activate your AI agent." : "Real-time insights on your agent's performance."}
          </p>
        </div>

        {!showZeroState && (
          <div className="flex items-center gap-2 bg-zinc-900/80 p-1 rounded-lg border border-white/5 backdrop-blur-sm">
            {['7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-300 ${timeRange === range
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : 'Last 3 Months'}
              </button>
            ))}
            <div className="w-px h-4 bg-white/10 mx-1"></div>
            <button
              onClick={handleDownload}
              className="p-1.5 text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-md group relative"
              title="Download PDF Report"
            >
              <Download className="w-4 h-4 group-hover:text-indigo-400 transition-colors" />
            </button>
          </div>
        )}
      </div>

      {showZeroState ? (

        <div className="flex flex-col gap-8 animate-silky delay-100 mt-8">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <SimpleSetupCard
              step="1"
              title="Connect a Channel"
              desc="Link WhatsApp or Instagram to let the AI reply."
              icon={Plug}
              color="text-indigo-400"
              bgColor="bg-indigo-500/10"
              btnText="Connect Now"
              onClick={() => onNavigate && onNavigate('instagram')}
            />

            <SimpleSetupCard
              step="2"
              title="Upload Knowledge"
              desc="Add your PDF or Website Link so AI knows prices."
              icon={UploadCloud}
              color="text-purple-400"
              bgColor="bg-purple-500/10"
              btnText="Go to Knowledge"
              onClick={() => onNavigate && onNavigate('knowledge')}
            />

            <div className="p-6 rounded-2xl bg-[#0F111A] border border-white/10 flex flex-col items-center text-center transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-full h-full bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-emerald-500/10 text-emerald-400">
                <Smartphone size={28} />
              </div>

              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Step 3</div>
              <h3 className="text-lg font-bold text-white mb-2">Test Live</h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed px-4">
                Send a "Hi" to your <strong>AI Agent</strong> to watch it handle questions instantly.
              </p>

              <div className="w-full py-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">Listening ...</span>
              </div>
            </div>
          </div>

          <div className="w-full text-center py-10 border-t border-white/5 relative">
            <div className="absolute left-1/2 -top-3 -translate-x-1/2 bg-[#050508] px-4 text-gray-500">
              <Activity size={20} />
            </div>
            <h3 className="text-gray-400 text-sm font-medium">
              Once you go live, your real-time metrics will appear here.
            </h3>
            <p className="text-gray-600 text-xs mt-1">
              We update charts instantly when new messages arrive.
            </p>
          </div>

        </div>

      ) : (

        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-silky delay-100">
            <KPICard
              title="Total Customers"
              value={totalLeads}
              icon={Target}
              trend="Live"
              trendColor="text-emerald-400"
              sub="Active Database"
            />
            <KPICard
              title="Messages Sent"
              value={totalMessages}
              icon={Zap}
              trend="Live"
              trendColor="text-emerald-400"
              sub="AI Responses"
              iconColor="text-amber-400"
            />
            <KPICard
              title="Interested Leads"
              value={qualifiedCount}
              icon={CheckCircle2}
              trend={`${totalLeads > 0 ? ((qualifiedCount / totalLeads) * 100).toFixed(1) : 0}%`}
              trendColor="text-purple-400"
              sub="Conversion Rate"
              iconColor="text-purple-400"
            />
            
            {/* FIXED: Uses SVG Icon for Rupee */}
            <KPICard
              title="Money Saved"
              value={
                <div className="flex items-center">
                  <IndianRupee className="w-5 h-5 md:w-6 md:h-6 mr-1" />
                  <span>{(totalMessages * 40).toLocaleString()}</span>
                </div>
              }
              icon={Wallet}
              trend="Est."
              trendColor="text-gray-400"
              sub="vs Manual Staff"
              iconColor="text-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-silky delay-200">
            <Card className="lg:col-span-2 min-h-[350px] flex flex-col relative overflow-hidden border-gray-800 bg-gray-900/30 hover:border-gray-700 transition-colors duration-500">
              <div className="flex justify-between items-start mb-6 z-10">
                <div>
                  <h3 className="text-lg font-bold text-white">Message Volume</h3>
                  <p className="text-xs text-gray-500">How many messages did the AI handle?</p>
                </div>
              </div>
              <div className="flex-1 w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barSize={32}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#333"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#666"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis
                      stroke="#666"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dx={-10}
                    />
                    <Tooltip
                      cursor={{ fill: '#ffffff', opacity: 0.05 }}
                      contentStyle={{
                        backgroundColor: '#18181b',
                        border: '1px solid #27272a',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
                      }}
                      itemStyle={{ color: '#fff', fontSize: '13px' }}
                      labelStyle={{ color: '#a1a1aa', marginBottom: '4px', fontSize: '12px' }}
                    />
                    <Bar
                      dataKey="replies"
                      fill="#6366f1"
                      radius={[4, 4, 0, 0]}
                      activeBar={{ fill: '#818cf8' }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="flex flex-col min-h-[350px] border-gray-800 bg-gray-900/30 hover:border-gray-700 transition-colors duration-500">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-white">Active Channels</h3>
                <p className="text-xs text-gray-500">Where are people messaging from?</p>
              </div>
              <div className="flex-1 relative">
                {platformData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={platformData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none" animationDuration={1500}>
                        {platformData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-500 text-sm">No data available</div>
                )}
              </div>
              <div className="mt-4 space-y-2">
                {platformData.map(p => (
                  <div key={p.name} className="flex justify-between text-sm group cursor-default">
                    <div className="flex items-center gap-2 text-gray-300 group-hover:text-white transition-colors">
                      <div className="w-2 h-2 rounded-full ring-2 ring-transparent group-hover:ring-white/20 transition-all" style={{ backgroundColor: p.color }} /> {p.name}
                    </div>
                    <div className="font-medium text-white">{p.value}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-silky delay-300">
            <Card className="border-gray-800 bg-gray-900/30 hover:border-gray-700 transition-colors duration-500">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white">Customer Stages</h3>
                <p className="text-xs text-gray-500">From first contact to sold</p>
              </div>
              <div className="space-y-6">
                {funnelData.map((stage) => {
                  const max = funnelData[0].value || 1;
                  const percent = Math.round((stage.value / max) * 100);
                  return (
                    <div key={stage.name} className="group">
                      <div className="flex justify-between text-xs text-gray-300 mb-2 group-hover:text-white transition-colors">
                        <span className="font-medium">{stage.name}</span>
                        <span className="font-bold">{stage.value}</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-800/50 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000 ease-out relative group-hover:brightness-110" style={{ width: `${percent}%`, backgroundColor: stage.fill }}>
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="lg:col-span-2 flex flex-col border-gray-800 bg-gray-900/30 hover:border-gray-700 transition-colors duration-500">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white">Live Activity</h3>
                <p className="text-xs text-gray-500">Real-time interactions from all channels</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-2 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                {metrics?.recentActivity?.length === 0 ? (
                  <div className="text-center text-gray-500 py-8 text-sm flex flex-col items-center justify-center h-full">
                    <MessageSquare className="w-8 h-8 mb-3 opacity-20" />
                    No recent activity detected.
                  </div>
                ) : (
                  metrics?.recentActivity?.map((act, idx) => (
                    <div key={idx} className="flex gap-4 p-3.5 rounded-xl bg-black/20 hover:bg-white/5 transition-all duration-300 border border-white/5 hover:border-white/10 group cursor-default">
                      <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 transition-shadow duration-300 ${act.role === 'agent' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0)] group-hover:shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0)] group-hover:shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className="text-sm text-white font-medium truncate">
                            {act.role === 'agent' ? <span className="text-indigo-300 font-bold">AI Agent</span> : act.leadName}
                          </p>
                          <span className="text-[10px] text-gray-600 flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" /> {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1 group-hover:text-gray-200 transition-colors leading-relaxed">{act.content}</p>
                        <p className="text-[10px] text-gray-600 mt-1.5 capitalize font-medium opacity-60 group-hover:opacity-100 transition-opacity">{act.platform}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

const KPICard = ({ title, value, icon: Icon, trend, trendColor, sub, iconColor = "text-indigo-400" }) => (
  <Card className="p-5 relative overflow-hidden group hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-500/30 transition-all duration-300 border-gray-800 bg-gray-900/30">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all duration-500 transform group-hover:scale-110 group-hover:rotate-12">
      <Icon className={`w-12 h-12 ${iconColor}`} />
    </div>
    <div className="text-gray-400 text-sm font-medium mb-1 group-hover:text-gray-300 transition-colors">{title}</div>
    <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
    <div className="flex items-center gap-2 mt-3">
      <span className={`text-xs font-bold ${trendColor} bg-white/5 px-1.5 py-0.5 rounded flex items-center gap-1`}>
        <TrendingUp className="w-3 h-3" /> {trend}
      </span>
      <span className="text-[10px] text-gray-600 uppercase tracking-wider">{sub}</span>
    </div>
  </Card>
);

const SimpleSetupCard = ({ step, title, desc, icon: Icon, color, bgColor, btnText, disabled, onClick }) => (
  <div className="p-6 rounded-2xl bg-[#0F111A] border border-white/10 flex flex-col items-center text-center hover:border-white/20 transition-all group relative overflow-hidden">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${bgColor} ${color}`}>
      <Icon size={28} />
    </div>
    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Step {step}</div>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-sm text-gray-400 mb-6 leading-relaxed px-4">{desc}</p>
    <button
      disabled={disabled}
      onClick={onClick}
      className={`px-6 py-2.5 rounded-lg text-sm font-bold w-full transition-all flex items-center justify-center gap-2 ${disabled ? 'bg-white/5 text-gray-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}`}
    >
      {btnText} {!disabled && <ArrowRight size={14} />}
    </button>
  </div>
);

export default OverviewPage;