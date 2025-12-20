import React, { useState, useEffect } from 'react';
import {
  BarChart3, Database, BookOpen, Settings, LogOut,
  X, Mail, Phone, MapPin, Globe, Building2, User,
  AlertCircle, Menu
} from 'lucide-react';

import OverviewPage from '../pages/Dashboard/Overview';
import LeadDataPage from '../pages/Dashboard/LeadData';
import KnowledgeBasePage from '../pages/Dashboard/KnowledgeBase';
import SettingsPage from '../pages/Dashboard/Settings';

import { apiFetch } from '../utils/api';

const InfoRow = ({ icon: Icon, label, value }) => {
  if (!value) return null;
  return (
    <div className="group flex items-center gap-4 p-3 rounded-xl bg-[#08090F] border border-white/5 hover:border-indigo-500/30 transition-colors duration-300">
      <div className="w-10 h-10 rounded-lg bg-[#050508] flex items-center justify-center shrink-0 border border-white/10 group-hover:border-indigo-500/30 group-hover:text-indigo-400 text-gray-500 transition-all">
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-0.5">{label}</p>
        <p className="text-sm text-gray-200 font-medium truncate">{value}</p>
      </div>
    </div>
  );
};

const DashboardLayout = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showProfile, setShowProfile] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Initialize Profile with LocalStorage (Fallback)
  const [profileData, setProfileData] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : {};
  });

  const [needsConfig, setNeedsConfig] = useState(false);
  const [needsKbConfig, setNeedsKbConfig] = useState(false);

  const isFilled = (val) => val && val.toString().trim().length > 0;

  const fetchAllStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;


      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const [settingsRes, kbRes] = await Promise.all([
        apiFetch('/api/client/settings', { headers }),
        apiFetch('/api/client/knowledgebase', { headers })
      ]);

      // 1. CHECK SETTINGS
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        const p = data.profile || {};
        const a = data.agentConfig || {};

        setProfileData(prev => ({ ...prev, ...p }));

        const isProfileComplete =
          isFilled(p.fullName) &&
          isFilled(p.email) &&
          isFilled(p.companyName);

        const isAgentComplete =
          isFilled(a.botName) &&
          isFilled(a.greeting);

        setNeedsConfig(!isProfileComplete || !isAgentComplete);
      } else {
        setNeedsConfig(true);
      }

      // 2. CHECK KNOWLEDGE BASE
      if (kbRes.ok) {
        const kbData = await kbRes.json();
        const co = kbData.companyDetails || {};
        const prod = kbData.productDetails || {};

        const isCompanyComplete =
          isFilled(co.companyName) &&
          isFilled(co.industry) &&
          isFilled(co.missionStatement) &&
          isFilled(co.uniqueSellingPoint) &&
          isFilled(co.targetAudience);

        const isProductComplete =
          isFilled(prod.productName) &&
          isFilled(prod.pricingModel) &&
          isFilled(prod.description) &&
          isFilled(prod.painPoints) &&
          isFilled(prod.keyFeatures);

        setNeedsKbConfig(!isCompanyComplete || !isProductComplete);
      } else {
        setNeedsKbConfig(true);
      }

    } catch (error) {
      console.error("Dashboard Sync Error:", error);
      setNeedsConfig(true);
      setNeedsKbConfig(true);
    }
  };

  useEffect(() => {
    fetchAllStatus();
  }, [activeTab]);

  const sidebarItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { id: 'leads', icon: Database, label: 'Lead Data' },
    { id: 'knowledge', icon: BookOpen, label: 'Knowledge Base', alert: needsKbConfig },
    { id: 'settings', icon: Settings, label: 'Settings', alert: needsConfig },
  ];

  const getDisplayName = (profileObj) => {
    return profileObj?.fullName || profileObj?.name || "Account";
  };

  const renderAvatar = (profileObj, size = "md") => {
    const name = getDisplayName(profileObj);
    const initials = name === "Account" ? "U" : name.substring(0, 2).toUpperCase();
    const sizeClass = size === "lg" ? "w-24 h-24 text-3xl" : "w-9 h-9 text-sm";

    return (
      <div className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center font-bold text-white shadow-lg border border-white/10 relative overflow-hidden shrink-0`}>
        {initials}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewPage />;
      case 'leads': return <LeadDataPage />;
      case 'knowledge': return <KnowledgeBasePage onUpdate={fetchAllStatus} />;
      case 'settings': return <SettingsPage onProfileUpdate={fetchAllStatus} />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050508] text-gray-100 font-sans selection:bg-indigo-500/30 relative overflow-x-hidden">

      {showProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-[#050508]/90 backdrop-blur-md transition-opacity" onClick={() => setShowProfile(false)} />
          <div className="relative w-full max-w-sm p-[1px] rounded-3xl bg-gradient-to-b from-indigo-500/50 to-white/5 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="bg-[#08090F] rounded-[23px] h-full w-full relative overflow-hidden flex flex-col">
              <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-600/20 to-transparent pointer-events-none" />
              <button onClick={() => setShowProfile(false)} className="absolute top-4 right-4 z-20 p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>

              <div className="p-8 pb-6 flex flex-col items-center relative z-10 pt-12">
                <div className="relative mb-6 group">
                  <div className="absolute -inset-1 bg-indigo-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  {renderAvatar(profileData, "lg")}
                </div>

                <div className="text-center space-y-1 mb-8 w-full">
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    {getDisplayName(profileData)}
                  </h2>
                  <p className="text-indigo-400 text-sm font-medium">{profileData?.email || "No Email"}</p>
                  {profileData?.jobTitle && (
                    <div className="mt-3 inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      {profileData.jobTitle}
                    </div>
                  )}
                </div>

                <div className="w-full space-y-3">
                  <InfoRow icon={Building2} label="Company" value={profileData?.companyName} />
                  <InfoRow icon={Phone} label="Phone" value={profileData?.phoneNumber} />
                  <InfoRow icon={Globe} label="Website" value={profileData?.website} />
                </div>
              </div>

              <div className="p-4 bg-black/20 border-t border-white/5 mt-auto">
                <button onClick={onLogout} className="w-full py-3 rounded-xl bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/20 text-red-400 font-semibold text-sm transition-all flex items-center justify-center gap-2 group">
                  <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden animate-in fade-in"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`
        w-64 border-r border-white/5 bg-[#08090F] flex flex-col fixed h-full top-0 left-0 z-50 transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* The Container */}
              <rect width="100" height="100" rx="20" fill="#0F111A" />

              {/* The Solid Block (Left) */}
              <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dev)" />

              {/* The Chevron (Right) */}
              <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />

              <defs>
                <linearGradient id="grad-dev" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" /> {/* Indigo */}
                  <stop offset="1" stopColor="#3b82f6" /> {/* Blue */}
                </linearGradient>
              </defs>
            </svg>
            <span className="text-lg font-bold tracking-tight text-white">Kwalify<span className="text-indigo-400">.AI</span></span>
          </div>
          <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-gray-400 hover:text-white"><X className="w-6 h-6" /></button>
        </div>

        <div className="flex-1 py-6 px-4 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsMobileOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative
                ${activeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-gray-500 group-hover:text-white transition-colors'}`} />
                {item.label}
              </div>

              {item.alert && (
                <div className="relative group/tooltip">
                  <AlertCircle className="w-5 h-5 text-amber-500 animate-pulse drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                  <div className="absolute left-full ml-3 px-3 py-1.5 bg-amber-900/90 border border-amber-500/30 text-amber-100 text-xs font-medium rounded-lg whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                    Setup Required
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button onClick={onLogout} className="w-full flex items-center gap-3 text-sm text-gray-500 hover:text-red-400 px-4 py-3 transition-colors hover:bg-white/5 rounded-xl group">
            <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 md:ml-64 bg-[#050508] min-h-screen flex flex-col w-full">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 md:px-10 bg-[#050508]/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileOpen(true)} className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white"><Menu className="w-6 h-6" /></button>
            <h2 className="text-xl font-bold text-white capitalize tracking-tight">{sidebarItems.find(i => i.id === activeTab)?.label}</h2>
          </div>

          <button onClick={() => setShowProfile(true)} className="group flex items-center gap-3 pl-1 pr-4 py-1 rounded-full bg-[#08090F] border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer">
            {renderAvatar(profileData, "sm")}
            <div className="hidden md:flex flex-col items-start">
              <span className="text-xs font-bold text-white leading-tight group-hover:text-indigo-400 transition-colors">
                {getDisplayName(profileData).split(' ')[0]}
              </span>
              <span className="text-[10px] text-gray-500 font-medium leading-tight">Admin</span>
            </div>
            <div className={`hidden md:block w-1.5 h-1.5 rounded-full ml-1 shadow-lg ${needsConfig || needsKbConfig ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></div>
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