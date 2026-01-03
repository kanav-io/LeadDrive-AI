import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, CheckCircle2, RefreshCcw, Lock,
  Instagram, MessageCircle, MessageSquare, Heart,
  Copy, Power, ExternalLink, X, AlertCircle, AlertTriangle
} from 'lucide-react';
import { apiFetch } from '../../../utils/api';

const InstagramPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [pageDetails, setPageDetails] = useState({ name: '', id: '', username: '' });
  const [copied, setCopied] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [notification, setNotification] = useState(null);

  const CLIENT_ID = "4279950945627278";
  const REDIRECT_URI = `${window.location.origin}/integrations/instagram/callback`;

  const activeUsername = pageDetails.username || 'your_username';
  const displayLink = `ig.me/m/${activeUsername}?ref=direct`;
  const fullUrl = `https://${displayLink}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(fullUrl)}&bgcolor=ffffff`;

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const checkBackendStatus = async () => {
    const startTime = Date.now();
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await apiFetch('/api/client/integrations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.instagram?.enabled) {
          setIsConnected(true);
          const displayName = data.instagram.username
            ? `@${data.instagram.username}`
            : data.instagram.pageName;

          setPageDetails({
            name: displayName,
            id: data.instagram.pageId,
            username: data.instagram.username
          });
        } else {
          setIsConnected(false);
        }
      }
    } catch (err) {
      // silent
    } finally {
      const elapsed = Date.now() - startTime;
      const buffer = Math.max(0, 1200 - elapsed);

      setTimeout(() => {
        setIsLoading(false);
        setIsConnecting(false);
      }, buffer);
    }
  };

  useEffect(() => {
    checkBackendStatus();

    const channel = new BroadcastChannel('insta_auth');
    channel.onmessage = (event) => {
      const data = event.data;
      
      if (data === 'refresh_integrations' || data?.type === 'success') {
        setIsLoading(true);
        checkBackendStatus();
      } else if (data?.type === 'error') {
        setIsConnecting(false);
        setIsLoading(false);
        showNotification('error', data.message || "Connection failed");
      }
    };

    return () => channel.close();
  }, []);

  const handleInstagramLogin = () => {
    setIsConnecting(true);
    const scopes = [
      'instagram_business_basic',
      'instagram_business_manage_messages',
      'instagram_business_manage_comments',
      'instagram_business_manage_insights'
    ].join(',');

    const authUrl = `https://www.instagram.com/oauth/authorize?enable_fb_login=0&force_authentication=true&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=${scopes}#weblink`;

    const w = 600, h = 700;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    window.open(authUrl, 'InstagramLogin', `width=${w},height=${h},left=${left},top=${top},status=no,resizable=yes`);
  };

  const handleDisconnect = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/client/integrations/instagram/disconnect', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setIsConnected(false);
        setPageDetails({ name: '', id: '', username: '' });
        setShowDisconnectConfirm(false);
        showNotification('success', "Disconnected successfully.");
      } else {
        showNotification('error', "Failed to disconnect. Please try again.");
      }
    } catch {
      showNotification('error', "Network error during disconnection.");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showNotification('success', "Link copied to clipboard!");
  };

  const GradientBlob = ({ className }) => (
    <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] ${className}`} />
  );

  if (isLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white overflow-hidden">
        <GradientBlob className="w-[400px] h-[400px] md:w-[800px] md:h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Instagram className="w-12 h-12 text-white/20" />
          <p className="text-sm font-bold text-white/20 tracking-widest uppercase">
            Syncing...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto relative min-h-[85vh] flex items-center justify-center py-6 px-4 md:py-12 md:px-6 font-sans text-white overflow-hidden md:overflow-visible">

      <style>{`
        @keyframes silkyRise {
          0% { opacity: 0; transform: translateY(30px) scale(0.98); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-silky { animation: silkyRise 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
        .delay-100 { animation-delay: 0.2s; }
        .delay-200 { animation-delay: 0.4s; }
        .delay-300 { animation-delay: 0.6s; }
      `}</style>


      {notification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-top-4 duration-300 w-[90%] max-w-sm md:w-auto">
          <div className={`flex items-center gap-3 px-4 py-3 md:px-6 md:py-3 rounded-2xl shadow-2xl border backdrop-blur-md ${notification.type === 'error'
            ? 'bg-red-500/10 border-red-500/20 text-red-200'
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200'
            }`}>
            {notification.type === 'error'
              ? <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              : <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />}
            <span className="text-xs md:text-sm font-medium">{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-2 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showDisconnectConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-silky">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowDisconnectConfirm(false)} />
          <div className="relative bg-[#0F111A] border border-white/10 p-6 md:p-8 rounded-[32px] w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6 border border-red-500/20">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Disconnect Engine?</h3>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed">
              This will stop the AI from replying to all DMs, Comments, and Mentions immediately.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDisconnectConfirm(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-colors">Cancel</button>
              <button onClick={handleDisconnect} className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-900/20 transition-colors">Disconnect</button>
            </div>
          </div>
        </div>
      )}

      <GradientBlob className="w-[400px] h-[400px] md:w-[800px] md:h-[800px] top-[-20%] -left-40 animate-pulse" />
      <GradientBlob className="w-[300px] h-[300px] md:w-[600px] md:h-[600px] bottom-[-20%] -right-20 animate-pulse delay-1000" />

      {!isConnected ? (
        <div key="connect" className="w-full grid lg:grid-cols-2 gap-8 lg:gap-24 items-center animate-silky">

          {/* LEFT */}
          <div className="space-y-8 md:space-y-10">
            <div className="space-y-4 md:space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCAF45]/10 border border-[#FCAF45]/20 text-[#FCAF45] text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(252,175,69,0.1)]">
                <ShieldCheck className="w-4 h-4" /> PRE FLIGHT CHECK
              </div>
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
                Connect your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45]">
                  Instagram
                </span>
              </h1>
              <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-lg">
                Connect your account directly. No Facebook Page link required for full AI messaging access.
              </p>
            </div>

            <div className="space-y-6 md:space-y-8 pl-0 md:pl-2">
              {[{ title: "Professional Account", desc: "Ensure your account is set to Business or Creator." }, { title: "Enable DM Access", desc: "Allow access to messages in Settings > Privacy." }, { title: "Direct Login", desc: "Zero-friction connection using Instagram OAuth." }].map((item, i) => (
                <div key={i} className="flex gap-4 md:gap-5 items-start group">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center shrink-0 text-green-500 mt-0.5 shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-transform group-hover:scale-110">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg md:text-xl">{item.title}</h4>
                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex justify-center lg:justify-end mt-4 lg:mt-0">
            <div className="w-full max-w-md bg-[#08090F] border border-white/10 rounded-[32px] md:rounded-[40px] p-6 md:p-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45]" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#833AB4]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

              <div className="flex flex-col items-center text-center space-y-8 md:space-y-10 py-2 relative z-10">
                <div className="relative hover:scale-105 transition-transform duration-500 cursor-default">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#833AB4] to-[#FCAF45] blur-3xl opacity-30 rounded-full animate-pulse" />
                  <Instagram className="w-20 h-20 md:w-24 md:h-24 text-white relative z-10 drop-shadow-2xl" />
                </div>

                <div className="space-y-3">
                  <h3 className="text-xl md:text-2xl font-bold">Ready to Connect?</h3>
                  <p className="text-gray-400 text-sm mx-auto leading-relaxed max-w-[300px]">
                    We use the official Instagram Business API to safely manage your engagement.
                  </p>
                </div>

                <button
                  onClick={handleInstagramLogin}
                  disabled={isConnecting}
                  className="w-full py-3 md:py-4 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45] hover:opacity-90 text-white font-bold text-base md:text-lg rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg transform hover:-translate-y-1 active:translate-y-0"
                >
                  {isConnecting ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Instagram className="w-5 h-5" />}
                  {isConnecting ? 'Initializing...' : 'Login with Instagram'}
                </button>

                <div className="pt-4 border-t border-white/5 w-full">
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
                    <Lock className="w-3 h-3" /> Instagram Official API
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      ) : (

        <div key="dashboard" className="w-full max-w-6xl mx-auto space-y-8 md:space-y-12">

          <div className="text-center space-y-4 animate-silky">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black tracking-tight">
              Instagram <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCAF45]">AI Engine</span>
            </h1>

            <div className="flex flex-col md:flex-row items-center justify-center gap-3">
              <p className="text-gray-400 text-base md:text-lg">
                Your account is synced. Kwalify AI is active on:
              </p>

              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCAF45]/10 border border-[#FCAF45]/20 text-[#FCAF45] text-xs font-bold uppercase tracking-wider">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FCAF45] animate-pulse" />
                {pageDetails.name}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-silky delay-100">
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[32px] hover:border-purple-500/30 transition-colors group relative">
              <div className="absolute top-6 right-6 md:top-8 md:right-8">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                </span>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400 w-fit mb-6 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-white mb-2">DM Auto-Reply</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                The AI handles 100% of your incoming messages, qualifying leads and answering FAQs instantly.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[32px] hover:border-red-500/30 transition-colors group relative">
              <div className="absolute top-6 right-6 md:top-8 md:right-8">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                </span>
              </div>
              <div className="p-3 bg-red-500/10 rounded-2xl text-red-400 w-fit mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-white mb-2">Comment AI</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Automatically monitors comments. When a lead asks for info, the AI sends an immediate DM.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[32px] hover:border-orange-500/30 transition-colors group relative">
              <div className="absolute top-6 right-6 md:top-8 md:right-8">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                </span>
              </div>
              <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-400 w-fit mb-6 group-hover:scale-110 transition-transform">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-white mb-2">Story Mentions</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Instantly replies to Story tags with a personalized message to maximize viral reach.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-silky delay-200">
            <div className="lg:col-span-8 bg-gradient-to-br from-white/10 to-transparent border border-white/10 p-6 md:p-8 rounded-[40px] flex flex-col md:flex-row gap-8 items-center">
              <div className="bg-white p-3 rounded-2xl shadow-xl shrink-0">
                <img src={qrCodeUrl} alt="QR Code" className="w-20 h-20 md:w-24 md:h-24 object-contain" />
              </div>

              <div className="w-full flex-1 space-y-4 text-center md:text-left min-w-0">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Growth Link</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Share this link in your Bio or Ads to trigger the AI chat instantly.
                  </p>
                </div>

                <div className="w-full flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5 overflow-hidden">
                  <code className="text-[#FCAF45] font-mono text-[11px] truncate flex-1 min-w-0 select-all text-left">
                    {displayLink}
                  </code>
                  <button onClick={copyToClipboard} title="Copy Link" className="text-gray-500 hover:text-white transition-colors">
                    {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <a href={fullUrl} target="_blank" rel="noreferrer" title="Open Link" className="text-gray-400 hover:text-white transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-red-500/5 border border-red-500/10 p-6 md:p-8 rounded-[40px] flex flex-col justify-center text-center">
              <div className="flex items-center justify-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest mb-4">
                <Power className="w-3 h-3" /> Maintenance
              </div>

              <p className="text-gray-500 text-[10px] mb-6 leading-relaxed uppercase font-black">
                Disconnecting will stop all AI operations
              </p>

              <button
                onClick={() => setShowDisconnectConfirm(true)}
                className="w-full py-4 bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white rounded-2xl text-xs font-black transition-all border border-red-500/20"
              >
                DISCONNECT ENGINE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstagramPage;