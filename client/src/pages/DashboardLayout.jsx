import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart3, Database, BookOpen, Settings, LogOut,
  X, Mail, Phone, Globe, Building2, User,
  AlertCircle, Menu, Send, Instagram, 
  Sparkles, Zap, Clock, ShieldCheck, HelpCircle, AlertTriangle
} from 'lucide-react';

import OverviewPage from '../pages/Dashboard/Overview';
import LeadDataPage from '../pages/Dashboard/LeadData';
import KnowledgeBasePage from '../pages/Dashboard/KnowledgeBase';
import SettingsPage from '../pages/Dashboard/Settings';

import TelegramPage from '../pages/Dashboard/Channels/Telegram';
import WhatsAppPage from '../pages/Dashboard/Channels/WhatsApp';
import InstagramPage from '../pages/Dashboard/Channels/Instagram';

import { apiFetch } from '../utils/api';

const BrandLogo = () => (
  <div className="flex items-center gap-3">
    <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="20" fill="#0F111A" />
      <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dash)" />
      <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />
      <defs>
        <linearGradient id="grad-dash" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
    <span className="text-2xl font-bold text-white tracking-tight">
      Kwalify<span className="text-indigo-400">.AI</span>
    </span>
  </div>
);

const WhatsAppLogo = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.254-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.304-5.266c0-5.438 4.418-9.875 9.869-9.875 5.451 0 9.879 4.437 9.879 9.875 0 5.438-4.428 9.875-9.879 9.875" />
  </svg>
);

const PricingModal = ({ onClose }) => (
  <div className="fixed inset-0 z-[150] flex items-center justify-center px-4 animate-in fade-in duration-200">
    <div className="absolute inset-0 bg-[#050508]/80 backdrop-blur-sm" onClick={onClose} />
    <div className="relative w-full max-w-2xl bg-[#08090F] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-200">
      <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white z-20 bg-black/40 rounded-full hover:bg-black/60 transition-all">
        <X className="w-5 h-5" />
      </button>
      <div className="w-full md:w-5/12 bg-gradient-to-br from-indigo-600 to-blue-700 p-8 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider mb-4">
            <Zap className="w-3 h-3 fill-white" /> Power Up
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Refill Your<br/>Credits</h3>
          <p className="text-indigo-100 text-sm opacity-90">Fuel your AI agents to keep the leads flowing.</p>
        </div>
        <div className="relative z-10 mt-8">
          <ShieldCheck className="w-12 h-12 text-white/20" />
        </div>
      </div>
      <div className="flex-1 p-8 bg-[#08090F] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-6">
          <Clock className="w-8 h-8 text-indigo-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Payments Coming Soon</h3>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed max-w-xs">
          We are currently integrating secure payment gateways (Razorpay/Stripe) to bring you instant top-ups.
        </p>
        <button onClick={onClose} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-medium transition-all">
          Okay, I'll wait
        </button>
      </div>
    </div>
  </div>
);

const CreditsWidget = ({ amount, onAddClick }) => (
  <div className="mx-4 mt-auto mb-6 p-4 rounded-2xl bg-gradient-to-br from-[#0F111A] to-[#1A1F2E] border border-indigo-500/20 relative overflow-visible group">
    <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/20 blur-3xl pointer-events-none" />
    <div className="flex justify-between items-end mb-2 relative z-10">
      <div>
        <div className="flex items-center gap-1.5 mb-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-indigo-300">Message Credits</p>
          <div className="group/info relative cursor-help">
            <HelpCircle className="w-3 h-3 text-indigo-400 opacity-50 hover:opacity-100 transition-opacity" />
            <div className="absolute bottom-full left-0 mb-2 w-56 p-3 bg-[#1A1F2E] border border-white/10 rounded-xl shadow-xl text-left opacity-0 group-hover/info:opacity-100 transition-all pointer-events-none z-50 translate-y-2 group-hover/info:translate-y-0">
              <p className="text-[10px] text-gray-300 leading-relaxed font-medium">
                <span className="text-white font-bold">1 Credit</span> = 1 Engaged Conversation.
              </p>
              <div className="w-full h-[1px] bg-white/10 my-1.5" />
              <p className="text-[9px] text-gray-500 leading-relaxed">
                We only deduct a credit when the AI exchanges meaningful messages and answers questions. <br/>
                <span className="text-green-400">Short/Failed chats are free.</span>
              </p>
              <div className="absolute -bottom-1 left-1 w-2 h-2 bg-[#1A1F2E] border-r border-b border-white/10 transform rotate-45" />
            </div>
          </div>
        </div>
        <p className="text-xl font-bold text-white">
          {amount !== undefined && amount !== null ? amount.toLocaleString() : 0}
        </p>
      </div>
      <Sparkles className="w-4 h-4 text-indigo-400 mb-1" />
    </div>
    <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden mb-4 relative z-10">
      <div 
        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000" 
        style={{ width: `${Math.min(((amount || 0) / 5000) * 100, 100)}%` }} 
      />
    </div>
    <button onClick={onAddClick} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20">
      <Zap size={12} className="fill-white" /> Add Credits
    </button>
  </div>
);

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
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('kwalify_active_tab') || 'overview';
  });
  
  const [activeTooltip, setActiveTooltip] = useState(null); 

  const [showProfile, setShowProfile] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [profileData, setProfileData] = useState({});
  const [credits, setCredits] = useState(0); 
  const [needsConfig, setNeedsConfig] = useState(false);
  const [needsKbConfig, setNeedsKbConfig] = useState(false);

  const isFilled = (val) => val && val.toString().trim().length > 0;
  const isFetching = useRef(false);

  const fetchAllStatus = async () => {
    if (isFetching.current) return;
    isFetching.current = true;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const headers = { 
        'Authorization': `Bearer ${token}`, 
        'Content-Type': 'application/json' 
      };

      const [settingsRes, kbRes, creditsRes] = await Promise.all([
        apiFetch('/api/client/settings', { headers }),
        apiFetch('/api/knowledge', { headers }),
        apiFetch('/api/client/settings/credits', { headers })
      ]);

      if (settingsRes.ok) {
        const data = await settingsRes.json();
        const p = data.profile || {};
        const a = data.agentConfig || {};
        setProfileData(p);
        
        const configMissing = !(
          isFilled(p.fullName) && 
          isFilled(p.email) && 
          isFilled(p.companyName) && 
          isFilled(a.botName) && 
          isFilled(a.defaultGreeting)
        );
        setNeedsConfig(configMissing);
      }

      if (creditsRes.ok) {
        const data = await creditsRes.json();
        setCredits(data.credits || 0);
      }

      if (kbRes.ok) {
        const data = await kbRes.json();
        const form = data.form || {};
        const slots = data.slots || [];
        const isFormFilled = isFilled(form.businessName) && isFilled(form.industry);
        const hasData = slots.length > 0;

        setNeedsKbConfig(!isFormFilled || !hasData);
      }
    } catch (error) {
      console.error("Dashboard Sync Error:", error);
    } finally {
      isFetching.current = false;
    }
  };

  useEffect(() => { fetchAllStatus(); }, []);

  useEffect(() => {
    localStorage.setItem('kwalify_active_tab', activeTab);
  }, [activeTab]);

  const mainItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { 
      id: 'leads', 
      icon: Database, 
      label: 'Lead Data', 
      tooltip: 'View and download the list of all customers who messaged you.' 
    },
    { 
      id: 'knowledge', 
      icon: BookOpen, 
      label: 'Knowledge', 
      alert: needsKbConfig, 
      alertText: 'Complete Identity & Upload Data.',
      tooltip: 'Upload your Price List, Product PDF, or Website Link so the AI knows what to sell.'
    },
  ];

  const channelItems = [
    { id: 'telegram', icon: Send, label: 'Telegram', color: 'text-[#229ED9]' },
    { id: 'instagram', icon: Instagram, label: 'Instagram', color: 'text-[#E1306C]' },
    { id: 'whatsapp', icon: WhatsAppLogo, label: 'WhatsApp', color: 'text-[#25D366]' },
    { id: 'sms', icon: Phone, label: 'SMS', color: 'text-amber-500', disabled: true },
    { id: 'email', icon: Mail, label: 'Email', color: 'text-blue-400', disabled: true },
  ];

  const getDisplayName = (profileObj) => profileObj?.fullName || "Account";

  const renderAvatar = (profileObj, size = "md") => {
    const sizeClass = size === "lg" ? "w-24 h-24" : "w-9 h-9";
    const textSize = size === "lg" ? "text-3xl" : "text-sm";
    const iconSize = size === "lg" ? 40 : 18;
    const name = profileObj?.fullName;

    return (
      <div className={`${sizeClass} ${textSize} rounded-full bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center font-bold text-white shadow-lg border border-white/10 shrink-0`}>
        {name ? (
          name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
        ) : (
          <User size={iconSize} className="opacity-90" />
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewPage onNavigate={setActiveTab} />;
      case 'leads': return <LeadDataPage />;
      case 'knowledge': return <KnowledgeBasePage onUpdate={fetchAllStatus} />;
      case 'settings': return <SettingsPage onProfileUpdate={fetchAllStatus} />;
      case 'telegram': return <TelegramPage onUpdate={fetchAllStatus} />;
      case 'whatsapp': return <WhatsAppPage />;
      case 'instagram': return <InstagramPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050508] text-gray-100 font-sans selection:bg-indigo-500/30 relative overflow-x-hidden">
      
      {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}

      {showProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-[#050508]/90 backdrop-blur-md" onClick={() => setShowProfile(false)} />
          <div className="relative w-full max-w-sm p-[1px] rounded-3xl bg-gradient-to-b from-indigo-500/50 to-white/5 shadow-2xl">
            <div className="bg-[#08090F] rounded-[23px] p-8 flex flex-col items-center relative overflow-hidden">
              <button onClick={() => setShowProfile(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
              <div className="mb-6">{renderAvatar(profileData, "lg")}</div>
              <h2 className="text-2xl font-bold text-white mb-1 leading-tight text-center">{getDisplayName(profileData)}</h2>
              <p className="text-indigo-400 text-sm mb-8 font-medium italic">{profileData?.jobTitle || "Executive Admin"}</p>
              
              <div className="w-full space-y-3">
                <InfoRow icon={Building2} label="Organization" value={profileData?.companyName} />
                <InfoRow icon={User} label="Designation" value={profileData?.jobTitle} />
                <InfoRow icon={Mail} label="Personal Email" value={profileData?.email} />
                <InfoRow icon={Phone} label="Contact Line" value={profileData?.phone} />
                <InfoRow icon={Globe} label="Web Address" value={profileData?.website} />
              </div>

              <button onClick={onLogout} className="w-full mt-8 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE OVERLAY: This effectively closes the menu when clicking outside */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`w-64 border-r border-white/5 bg-[#08090F] flex flex-col fixed h-full z-50 transition-transform duration-300 md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-24 flex items-center px-6 border-b border-white/5">
          <BrandLogo />
        </div>

        <div className="flex-1 py-6 px-4 space-y-8 overflow-y-auto custom-scrollbar">
          <div className="space-y-1">
            {mainItems.map((item) => (
              <div key={item.id} className="relative">
                <button 
                  onClick={() => { setActiveTab(item.id); setIsMobileOpen(false); }}
                  
                  onMouseEnter={(e) => {
                    if (item.tooltip) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setActiveTooltip({ text: item.tooltip, top: rect.top, type: 'standard' });
                    }
                  }}
                  onMouseLeave={() => setActiveTooltip(null)}

                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {item.alert && (
                      <div 
                        onMouseEnter={(e) => {
                          e.stopPropagation(); 
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveTooltip({ text: item.alertText || "Action Required", top: rect.top, type: 'warning' });
                        }}
                        onMouseLeave={(e) => {
                          e.stopPropagation();
                          setActiveTooltip(null);
                        }}
                        className="cursor-pointer"
                      >
                        <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse" />
                      </div>
                    )}
                    
                    {item.tooltip && (
                      <div className="p-1 rounded-full text-gray-500 hover:text-white transition-colors cursor-help">
                        <HelpCircle className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Channels</h3>
            <div className="space-y-1">
              {channelItems.map((item) => (
                <button key={item.id} disabled={item.disabled} onClick={() => { if (!item.disabled) { setActiveTab(item.id); setIsMobileOpen(false); } }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all group ${item.disabled ? 'opacity-40 cursor-not-allowed grayscale' : activeTab === item.id ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
                  <div className="flex items-center gap-3">
                    {typeof item.icon === 'function' ? <item.icon className={`w-4 h-4 transition-transform ${!item.disabled && 'group-hover:scale-110'} ${item.color}`} /> : <item.icon className={`w-4 h-4 transition-transform ${!item.disabled && 'group-hover:scale-110'} ${item.color}`} />}
                    {item.label}
                  </div>
                  {item.disabled && <span className="text-[8px] bg-white/10 px-1.5 py-0.5 rounded text-gray-400 font-bold tracking-tighter uppercase">Soon</span>}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => { setActiveTab('settings'); setIsMobileOpen(false); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-3"><Settings className="w-5 h-5" /> Settings</div>
            {needsConfig && (
              <div 
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  const rect = e.currentTarget.getBoundingClientRect();
                  setActiveTooltip({ text: "Profile incomplete. Please update details.", top: rect.top, type: 'warning' });
                }}
                onMouseLeave={(e) => { e.stopPropagation(); setActiveTooltip(null); }}
              >
                <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse cursor-pointer" />
              </div>
            )}
          </button>
        </div>

        {activeTooltip && (
          <div 
            className={`fixed left-64 ml-4 z-[999] w-64 p-3 border rounded-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 pointer-events-none 
              ${activeTooltip.type === 'warning' 
                ? 'bg-[#1A1F2E] border-amber-500/30 shadow-amber-500/10' 
                : 'bg-[#1A1F2E] border-white/10' 
              }`}
            style={{ top: activeTooltip.top - 20 }}
          >
            <div className={`flex items-center gap-2 mb-1.5 pb-1.5 border-b ${activeTooltip.type === 'warning' ? 'border-amber-500/20' : 'border-white/5'}`}>
              {activeTooltip.type === 'warning' ? (
                <AlertTriangle className="w-3 h-3 text-amber-500" />
              ) : (
                <HelpCircle className="w-3 h-3 text-indigo-400" />
              )}
              <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTooltip.type === 'warning' ? 'text-amber-500' : 'text-indigo-300'}`}>
                {activeTooltip.type === 'warning' ? 'Action Required' : 'What is this?'}
              </span>
            </div>
            <p className="text-[11px] text-gray-300 leading-relaxed font-medium">{activeTooltip.text}</p>
            <div className={`absolute top-8 -left-1 w-2 h-2 bg-[#1A1F2E] border-l border-b transform rotate-45 ${activeTooltip.type === 'warning' ? 'border-amber-500/30' : 'border-white/10'}`} />
          </div>
        )}

        <CreditsWidget amount={credits} onAddClick={() => setShowPricing(true)} />
      </aside>

      <div className="flex-1 md:ml-64 bg-[#050508] min-h-screen flex flex-col">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 md:px-10 bg-[#050508]/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileOpen(true)} className="md:hidden text-gray-400"><Menu className="w-6 h-6" /></button>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {[...mainItems, ...channelItems, {id:'settings', label:'Settings'}].find(i => i.id === activeTab)?.label}
            </h2>
          </div>
          
          <button onClick={() => setShowProfile(true)} className="flex items-center gap-3 pl-1 pr-4 py-1 rounded-full bg-[#08090F] border border-white/5 hover:border-indigo-500/30 transition-all group">
            {renderAvatar(profileData, "sm")}
            <div className="hidden md:flex flex-col items-start">
              <span className="text-xs font-bold text-white leading-tight group-hover:text-indigo-400 transition-colors">{getDisplayName(profileData).split(' ')[0]}</span>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Admin</span>
            </div>
          </button>
        </header>

        <main className="flex-1 p-4 md:p-10 w-full overflow-x-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;