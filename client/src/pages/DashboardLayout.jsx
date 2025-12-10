import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Database, BookOpen, Settings, Bot, LogOut, 
  X, Mail, Phone, MapPin, Globe, Building2, User, AlertCircle, Menu // <--- Added Menu Icon
} from 'lucide-react';

import OverviewPage from '../pages/Dashboard/Overview';
import LeadDataPage from '../pages/Dashboard/LeadData';
import KnowledgeBasePage from '../pages/Dashboard/KnowledgeBase';
import SettingsPage from '../pages/Dashboard/Settings';

import { apiFetch } from '../utils/api';

const DashboardLayout = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showProfile, setShowProfile] = useState(false);
  const [profileData, setProfileData] = useState(null);
  
  // --- NEW: Mobile Sidebar State ---
  const [isMobileOpen, setIsMobileOpen] = useState(false); 

  // --- CONFIG ALERTS ---
  const [needsConfig, setNeedsConfig] = useState(false);
  const [needsKbConfig, setNeedsKbConfig] = useState(false);

  // --- 1. FETCH STATUS ---
  useEffect(() => {
    const fetchAllStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const [settingsRes, kbRes] = await Promise.all([
          apiFetch('/api/client/settings'),
          apiFetch('/api/client/knowledgebase')
        ]);

        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setProfileData(data.profile);
          const p = data.profile || {};
          const a = data.agentConfig || {};
          const isProfileComplete = p.fullName?.trim().length > 0 && p.email?.trim().length > 0 && p.companyName?.trim().length > 0;
          const isAgentConfigComplete = a.botName?.trim().length > 0; 
          setNeedsConfig(!isProfileComplete || !isAgentConfigComplete);
        }

        if (kbRes.ok) {
          const kbData = await kbRes.json();
          const co = kbData.companyDetails || {};
          const prod = kbData.productDetails || {};
          const isCoComplete = co.companyName?.trim().length > 0 && co.industry?.trim().length > 0;
          const isProdComplete = prod.productName?.trim().length > 0 && prod.pricingModel?.trim().length > 0;
          setNeedsKbConfig(!isCoComplete || !isProdComplete);
        }
      } catch (error) {
        console.error("Failed to load dashboard status", error);
      }
    };
    fetchAllStatus();
  }, [activeTab]);

  const sidebarItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { id: 'leads', icon: Database, label: 'Lead Data' },
    { id: 'knowledge', icon: BookOpen, label: 'Knowledge Base', alert: needsKbConfig },
    { id: 'settings', icon: Settings, label: 'Settings', alert: needsConfig },
  ];

  const renderAvatar = (name, size = "md") => {
    const hasName = name && name.trim().length > 0;
    const sizeClass = size === "lg" ? "w-24 h-24 text-3xl" : "w-8 h-8 text-sm";
    const iconSize = size === "lg" ? "w-10 h-10" : "w-4 h-4";
    return (
      <div className={`${sizeClass} rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md border border-white/10 relative overflow-hidden`}>
        {hasName ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : <User className={iconSize} />}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewPage />;
      case 'leads': return <LeadDataPage />;
      case 'knowledge': return <KnowledgeBasePage />;
      case 'settings': return <SettingsPage />;
      default: return <OverviewPage />;
    }
  };

  const InfoRow = ({ icon: Icon, label, value }) => {
    if (!value) return null;
    return (
      <div className="group flex items-center gap-4 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:border-indigo-500/50 transition-colors duration-300">
        <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center shrink-0 border border-zinc-800 group-hover:border-indigo-500/30 group-hover:text-indigo-400 text-zinc-400 transition-all">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5">{label}</p>
          <p className="text-sm text-zinc-100 font-medium truncate">{value}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-black text-gray-100 font-sans selection:bg-indigo-500/30 relative overflow-x-hidden">
      
      {/* --- PROFILE MODAL --- */}
      {showProfile && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity" onClick={() => setShowProfile(false)} />
          <div className="relative w-full max-w-sm p-[1px] rounded-3xl bg-gradient-to-b from-indigo-500 via-purple-600 to-zinc-800 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="bg-black rounded-[23px] h-full w-full relative overflow-hidden flex flex-col">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-600/20 blur-[80px] rounded-full pointer-events-none" />
              <button onClick={() => setShowProfile(false)} className="absolute top-4 right-4 z-20 p-2 bg-black/40 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>

              <div className="p-8 pb-6 flex flex-col items-center relative z-10">
                <div className="relative mb-6">
                  <div className="absolute -inset-1 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full blur opacity-70"></div>
                  {renderAvatar(profileData?.fullName, "lg")}
                </div>
                <div className="text-center space-y-2 mb-8 w-full">
                  <h2 className="text-2xl font-bold text-white tracking-tight">{profileData?.fullName || "Agent User"}</h2>
                  {profileData?.jobTitle && <div className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-indigo-300 tracking-wide">{profileData.jobTitle}</div>}
                </div>
                <div className="w-full space-y-3">
                  <InfoRow icon={Mail} label="Email" value={profileData?.email} />
                  <InfoRow icon={Phone} label="Phone" value={profileData?.phoneNumber} />
                  <InfoRow icon={Building2} label="Company" value={profileData?.companyName} />
                  <InfoRow icon={MapPin} label="Location" value={profileData?.location} />
                  <InfoRow icon={Globe} label="Website" value={profileData?.website} />
                </div>
              </div>
              <div className="p-4 bg-zinc-900/30 border-t border-white/5 mt-auto">
                <button onClick={onLogout} className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-semibold text-sm transition-all flex items-center justify-center gap-2 group">
                   <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform"/> Sign Out
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MOBILE OVERLAY --- */}
      {/* Clicking this dark background closes the sidebar */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-20 md:hidden animate-in fade-in"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* --- SIDEBAR --- */}
      <aside className={`
        w-64 border-r border-white/10 bg-gray-950 flex flex-col fixed h-full top-0 left-0 z-30 transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-900/20">
              <Bot className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">LeadDrive</span>
          </div>
          {/* Close Button (Only Visible on Mobile) */}
          <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-1 py-6 px-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileOpen(false); // <--- Close sidebar when link is clicked
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative
                ${activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5" />
                {item.label}
              </div>
              {item.alert && (
                <div className="relative group/tooltip">
                   <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse" />
                   <div className="hidden md:block absolute left-full ml-3 top-1/2 -translate-y-1/2 w-48 bg-gray-900 text-xs text-white p-2 rounded border border-gray-700 opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                      Complete your setup! Essential data missing.
                   </div>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button onClick={onLogout} className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-red-400 px-2 py-2 transition-colors hover:bg-red-900/10 rounded-lg">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 md:ml-64 bg-black min-h-screen flex flex-col w-full">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 md:px-10 bg-black/50 backdrop-blur sticky top-0 z-40">
          
          <div className="flex items-center gap-4">
            {/* HAMBURGER BUTTON (Mobile Only) */}
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <h2 className="text-xl font-semibold text-white capitalize tracking-tight">
              {sidebarItems.find(i => i.id === activeTab)?.label}
            </h2>
          </div>
          
          <button 
            onClick={() => setShowProfile(true)}
            className="group flex items-center gap-3 p-1 pr-4 rounded-full bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 transition-all cursor-pointer"
          >
            {renderAvatar(profileData?.fullName, "sm")}
            <span className="text-sm font-medium text-zinc-300 group-hover:text-white hidden md:block">
              {profileData?.fullName ? profileData.fullName.split(' ')[0] : "Profile"}
            </span>
          </button>
        </header>

        <main className="flex-1 p-4 md:p-10 w-full max-w-[100vw] overflow-x-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;