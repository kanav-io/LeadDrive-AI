import React, { useState } from 'react';
import { 
  Instagram, Zap, ShieldCheck, HelpCircle, 
  CheckCircle2, Sparkles, MessageCircle, Heart 
} from 'lucide-react';

const InstagramPage = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [formData, setFormData] = useState({ pageId: '', token: '' });

  const handleConnect = () => {
    // Simulation of connection event
    if (!formData.pageId || !formData.token) return;
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
    }, 2000);
  };

  // The iconic Instagram gradient shape for background ambiance
  const GradientBlob = ({ className }) => (
    <div className={`absolute -z-10 filter blur-[100px] opacity-30 mix-blend-screen rounded-full bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] ${className}`} />
  );

  return (
    <div className="max-w-7xl mx-auto relative min-h-[80vh] flex items-center animate-in fade-in duration-700">
      {/* Ambient Background Glows */}
      <GradientBlob className="w-[500px] h-[500px] top-0 -left-40 animate-pulse-slow" />
      <GradientBlob className="w-[400px] h-[400px] bottom-0 -right-20 animate-pulse-slow delay-700" />

      <div className="grid lg:grid-cols-12 gap-16 items-center w-full z-10">
        
        {/* LEFT SIDE: VISUALS & VALUE PROP */}
        <div className="lg:col-span-6 space-y-8">
          <div>
            <h1 className="text-5xl font-extrabold text-white tracking-tight leading-tight">
              Turn DMs into <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45]">
                Revenue on Autopilot.
              </span>
            </h1>
            <p className="text-lg text-gray-400 mt-6 max-w-md leading-relaxed">
              Connect your Professional Instagram account. Your AI agent will handle inquiries, qualify leads, and book meetings directly in the chat, 24/7.
            </p>
          </div>

          {/* Fake DM Mockup UI */}
          <div className="relative max-w-md">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#833AB4] to-[#FCAF45] rounded-[30px] blur opacity-30"></div>
            <div className="relative bg-[#08090F]/80 backdrop-blur-xl border border-white/10 p-6 rounded-[28px] overflow-hidden">
              <div className="flex items-center justify-between mb-6 opacity-50">
                <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-400 to-orange-500"></div><div className="w-24 h-3 rounded-full bg-white/20"></div></div>
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-4">
                {/* Incoming Message */}
                <div className="flex items-end gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-600 shrink-0"></div>
                  <div className="bg-[#262626] p-4 rounded-2xl rounded-bl-none text-sm text-gray-200 max-w-[80%]">
                    Hey! How much does your premium plan cost?
                  </div>
                </div>
                {/* AI Reply */}
                <div className="flex items-end gap-3 justify-end">
                  <div className="bg-gradient-to-r from-[#833AB4] to-[#FD1D1D] p-4 rounded-2xl rounded-br-none text-sm text-white max-w-[80%] shadow-lg shadow-purple-500/20 relative">
                    <Sparkles className="w-4 h-4 text-yellow-300 absolute -top-2 -left-2" />
                     It's $99/mo! Would you like to see a quick demo of what's included? 🚀
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#833AB4] to-[#FCAF45] shrink-0 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white fill-white" />
                  </div>
                </div>
                 <div className="flex justify-end gap-2 mt-2 text-xs text-gray-500 pr-12 animate-pulse">
                    <span>AI Agent typing...</span>
                 </div>
              </div>
            </div>
          </div>
        </div>


        {/* RIGHT SIDE: THE SETUP CARD (Glassmorphism) */}
        <div className="lg:col-span-6">
          <div className={`relative bg-white/5 backdrop-blur-2xl border border-white/10 p-8 md:p-10 rounded-[40px] shadow-2xl overflow-hidden transition-all duration-500 ${isConnected ? 'border-[#FCAF45]/50' : ''}`}>
            
            {isConnected && (
               <div className="absolute inset-0 bg-[#08090F]/90 z-20 flex flex-col items-center justify-center text-center p-10 animate-in fade-in">
                  <div className="w-24 h-24 bg-gradient-to-tr from-[#833AB4] to-[#FCAF45] rounded-full flex items-center justify-center mb-6 shadow-xl shadow-orange-500/20">
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Instagram Connected!</h2>
                  <p className="text-gray-400 mb-8">Your AI is now active on your DMs.</p>
                  <button onClick={() => setIsConnected(false)} className="px-6 py-3 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors">Disconnect</button>
               </div>
            )}

            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-gradient-to-tr from-[#833AB4] to-[#FCAF45] rounded-2xl shadow-lg shadow-purple-500/20">
                <Instagram className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Connect Account</h2>
                <p className="text-sm text-gray-400 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#FCAF45]" /> Uses secure Meta Graph API
                </p>
              </div>
            </div>

            <div className="space-y-6 relative z-10">
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                  Facebook Page ID
                  <HelpCircle className="w-4 h-4 text-gray-600 group-hover:text-gray-400 cursor-help transition-colors" />
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. 1092837465..." 
                  value={formData.pageId}
                  onChange={(e) => setFormData({...formData, pageId: e.target.value})}
                  className="w-full bg-[#050508]/50 border border-white/10 rounded-2xl px-6 py-5 text-sm text-gray-200 outline-none focus:border-[#FD1D1D] focus:ring-1 focus:ring-[#FD1D1D] transition-all duration-300 placeholder:text-gray-600" 
                />
              </div>
              
              <div className="space-y-2 group">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                   System User Access Token
                   <HelpCircle className="w-4 h-4 text-gray-600 group-hover:text-gray-400 cursor-help transition-colors" />
                </label>
                <input 
                  type="password" 
                  placeholder="EAAB..." 
                  value={formData.token}
                  onChange={(e) => setFormData({...formData, token: e.target.value})}
                  className="w-full bg-[#050508]/50 border border-white/10 rounded-2xl px-6 py-5 text-sm text-[#FCAF45] outline-none focus:border-[#FCAF45] focus:ring-1 focus:ring-[#FCAF45] transition-all duration-300 font-mono placeholder:text-gray-600" 
                />
              </div>

              <button 
                onClick={handleConnect}
                disabled={!formData.pageId || !formData.token || isConnecting}
                className="w-full py-5 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] hover:opacity-90 text-white font-bold text-lg rounded-2xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 shadow-xl shadow-orange-500/20 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                {isConnecting ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6 fill-white" />}
                {isConnecting ? 'Connecting...' : 'Activate Instagram Agent'}
              </button>
            </div>

            {/* Decorative Requirements Pills */}
            <div className="mt-10 pt-8 border-t border-white/5 flex flex-wrap gap-3 justify-center">
               <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-gray-400 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#FD1D1D]"></div> Requires Professional Account
               </div>
               <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-gray-400 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#833AB4]"></div> Linked to Facebook Page
               </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default InstagramPage;