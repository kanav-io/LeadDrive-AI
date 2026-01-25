import React, { useState, useEffect } from 'react';
import { 
  Send, Copy, CheckCircle2, 
  RefreshCcw, ShieldCheck, QrCode,
  Info, Zap, Download, Lock, Share2, AlertTriangle, ExternalLink
} from 'lucide-react';
import { apiFetch } from '../../../utils/api'; 

const TelegramPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [botToken, setBotToken] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isConnected, setIsConnected] = useState(false); 
  const [botDetails, setBotDetails] = useState({ username: '', name: '' });
  const [copied, setCopied] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      const startTime = Date.now();
      
      try {
        const token = localStorage.getItem('token');
        const response = await apiFetch('/api/client/integrations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const integrations = await response.json();
          const tg = integrations.telegram;
          if (tg && tg.botToken) {
            setBotToken(tg.botToken);
            setBotDetails({ 
              username: tg.botUsername || '', 
              name: tg.botName || '' 
            });
            setIsConnected(true);
          }
        }
      } catch (err) {
        console.error("Failed to fetch Telegram status", err);
      } finally {
        const elapsed = Date.now() - startTime;
        const buffer = Math.max(0, 1200 - elapsed);
        
        setTimeout(() => setIsLoading(false), buffer);
      }
    };
    checkStatus();
  }, []);

  const botLink = isConnected 
    ? `https://t.me/${botDetails.username.replace('@', '')}` 
    : "https://t.me/your_bot_placeholder";

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(botLink)}`;

  const handleVerify = async () => {
    if (!botToken) return;
    setIsVerifying(true);
    setApiError('');
    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/client/integrations/telegram/verify', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ token: botToken })
      });
      const data = await response.json();
      if (response.ok) {
        setIsConnected(true);
        setBotDetails({ username: data.botDetails.username, name: data.botDetails.name });
      } else {
        setApiError(data.error || "Verification failed.");
      }
    } catch (error) {
      setApiError("Network error.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/client/integrations/telegram/disconnect', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setIsConnected(false);
        setBotToken('');
        setBotDetails({ username: '', name: '' });
        setShowDisconnectConfirm(false);
      }
    } catch (err) {
      console.error("Disconnect failed", err);
    }
  };

  const handleDownloadQR = async () => {
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-${botDetails.username || 'bot'}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
  };

  const copyToClipboard = () => {
    if (!isConnected) return;
    navigator.clipboard.writeText(botLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share && isConnected) {
      try {
        await navigator.share({
          title: 'My AI Sales Bot',
          text: `Talk to my AI agent ${botDetails.name} on Telegram!`,
          url: botLink,
        });
      } catch (err) { copyToClipboard(); }
    } else {
      copyToClipboard();
    }
  };

  const GradientBlob = ({ className }) => (
    <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#229ED9] via-[#0088cc] to-[#36AEE2] ${className}`} />
  );

  if (isLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white overflow-hidden">
        <GradientBlob className="w-[400px] h-[400px] md:w-[800px] md:h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
           <Send className="w-12 h-12 text-white/20" />
           <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10 relative font-sans px-4 md:px-6 overflow-x-hidden">
      
      <style>{`
        @keyframes silkyRise {
          0% { opacity: 0; transform: translateY(30px) scale(0.98); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-silky { animation: silkyRise 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
      `}</style>

      {showDisconnectConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-silky">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDisconnectConfirm(false)} />
          <div className="relative bg-[#0F111A] border border-white/10 p-6 md:p-8 rounded-3xl max-w-sm w-full shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Disconnect Bot?</h3>
            <p className="text-gray-400 text-sm mb-8 leading-relaxed">This will stop your AI agent from responding to messages. You'll need to re-verify the token to reactivate it.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDisconnectConfirm(false)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all">Cancel</button>
              <button onClick={handleDisconnect} className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-all">Disconnect</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6 md:space-y-8 animate-silky">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                <div className="p-2 bg-[#229ED9]/10 rounded-lg shrink-0">
                <Send className="w-6 h-6 text-[#229ED9]" />
                </div>
                Telegram AI
            </h1>
            <p className="text-gray-500 mt-2 text-sm md:text-base">Activate your AI agent and manage your deployment assets.</p>
            </div>
            
            {isConnected && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold w-fit">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                ACTIVE: {botDetails.username}
            </div>
            )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className={`md:col-span-3 border rounded-3xl p-5 md:p-6 flex flex-col justify-between relative overflow-hidden transition-all ${isConnected ? 'bg-gradient-to-br from-[#0A0B14] to-[#08090F] border-indigo-500/20' : 'bg-[#08090F] border-white/5'}`}>
              <div className="flex items-center justify-between mb-6">
                  <h3 className={`text-xs md:text-sm font-bold uppercase tracking-widest ${isConnected ? 'text-indigo-400' : 'text-gray-500'}`}>Shareable Bot Link</h3>
                  <button onClick={handleShare} disabled={!isConnected}><Share2 className={`w-4 h-4 ${isConnected ? 'text-indigo-400' : 'text-gray-600'}`} /></button>
              </div>
              
              <div className={`flex items-center gap-3 p-3 md:p-4 rounded-2xl border transition-all min-w-0 ${isConnected ? 'bg-black/40 border-white/10' : 'bg-black/20 border-white/5'}`}>
                  <code className={`text-xs md:text-sm truncate flex-1 font-mono min-w-0 ${isConnected ? 'text-indigo-300' : 'text-gray-600 filter blur-[4px]'}`}>{botLink}</code>
                  <button 
                  onClick={copyToClipboard}
                  disabled={!isConnected}
                  className={`p-2 md:p-3 rounded-xl transition-all shrink-0 flex items-center gap-2 font-bold text-sm ${isConnected ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
                  >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
              </div>

              {!isConnected && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-10 flex items-center justify-center p-4 text-center">
                  <div className="bg-[#08090F] px-4 py-3 rounded-full flex items-center gap-2 border border-white/10 shadow-2xl max-w-full">
                    <Lock className="w-3 h-3 text-indigo-400 shrink-0" />
                    <span className="text-[9px] md:text-[10px] font-bold text-gray-300 uppercase tracking-widest whitespace-nowrap">Connect Token to Unlock</span>
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-2 border border-white/5 bg-[#08090F] rounded-3xl p-5 md:p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <h3 className={`text-xs md:text-sm font-bold uppercase tracking-widest mb-6 w-full text-left ${isConnected ? 'text-white' : 'text-gray-500'}`}>Bot QR Code</h3>
              <div className={`w-32 h-32 bg-white rounded-2xl flex items-center justify-center p-3 mb-6 transition-all ${isConnected ? 'scale-100 opacity-100' : 'scale-90 opacity-20 blur-sm'}`}>
                  {isConnected ? <img src={qrCodeUrl} alt="QR Code" className="w-full h-full rounded-lg" /> : <QrCode className="w-full h-full text-black" />}
              </div>
              <div className="flex gap-2 w-full">
                  <button 
                  onClick={handleDownloadQR}
                  disabled={!isConnected}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2
                      ${isConnected ? 'bg-white/5 hover:bg-white/10 text-white border border-white/10' : 'bg-white/5 text-gray-500 cursor-not-allowed pointer-events-none'}`}
                  >
                  <Download className="w-4 h-4" /> Download
                  </button>
                  <button 
                  onClick={handleShare}
                  disabled={!isConnected}
                  className={`p-3 rounded-xl transition-all flex items-center justify-center
                      ${isConnected ? 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
                  >
                  <Share2 className="w-4 h-4" />
                  </button>
              </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-white/5 pt-8">
            <div className="lg:col-span-8 space-y-6">
            <div className="bg-[#08090F] border border-white/5 rounded-3xl p-5 md:p-8 space-y-8 relative overflow-hidden">
                {isConnected && <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-emerald-500" />}
                
                <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                    <ShieldCheck className="w-6 h-6 text-indigo-400" />
                    {isConnected ? 'Telegram Connected' : 'Setup Bot Token'}
                </h2>
                <p className="text-sm text-gray-500 mt-2">
                    {isConnected 
                    ? `Your agent "${botDetails.name}" is currently managing your Telegram messages.` 
                    : 'Link your Telegram API key to unlock your shareable link and QR code.'}
                </p>
                </div>

                {!isConnected ? (
                <div className="space-y-4">
                    {/* NEW LAYOUT: Label + Link on top */}
                    <div>
                        <div className="flex justify-between items-center mb-2 px-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Access Token</label>
                            <a 
                                href="https://t.me/botfather" 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                            >
                                Get Token <ExternalLink size={10} />
                            </a>
                        </div>
                        <input 
                            type="password"
                            placeholder="Paste token here..."
                            className={`w-full bg-[#050508] border rounded-2xl px-4 py-4 md:px-6 md:py-5 text-sm text-indigo-300 outline-none focus:border-indigo-500 transition-all font-mono ${apiError ? 'border-red-500' : 'border-white/10'}`}
                            value={botToken}
                            onChange={(e) => setBotToken(e.target.value)}
                        />
                    </div>

                    {apiError && <p className="text-xs text-red-500 ml-2">{apiError}</p>}
                    
                    <button 
                    onClick={handleVerify}
                    disabled={!botToken || isVerifying}
                    className="w-full py-3 md:py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                    {isVerifying ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                    {isVerifying ? 'Connecting...' : 'Activate AI Agent'}
                    </button>
                </div>
                ) : (
                <div className="p-4 md:p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500"><CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" /></div>
                        <div><p className="text-sm font-bold text-white">Bot Active: {botDetails.name}</p><p className="text-xs text-gray-500">{botDetails.username}</p></div>
                    </div>
                    <button 
                        onClick={() => setShowDisconnectConfirm(true)} 
                        className="w-full md:w-auto text-xs font-bold text-red-400 hover:text-red-300 px-4 py-3 bg-red-500/5 rounded-lg border border-red-500/10"
                    >
                        Disconnect
                    </button>
                </div>
                )}
            </div>
            </div>

            <div className="lg:col-span-4">
            <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-2">
                <Info className="w-4 h-4" /> Quick Instructions
                </h3>
                <ul className="space-y-3">
                <li className="text-[11px] text-gray-400 leading-relaxed"><strong className="text-white block mb-0.5">1. Get Token</strong>Message @BotFather on Telegram and use the /newbot command.</li>
                <li className="text-[11px] text-gray-400 leading-relaxed"><strong className="text-white block mb-0.5">2. Paste & Verify</strong>Paste the token here to link your AI brain to the Telegram identity.</li>
                <li className="text-[11px] text-gray-400 leading-relaxed"><strong className="text-white block mb-0.5">3. Share & Sell</strong>Put the link in your bio. Every message will now be handled by Kwalify.</li>
                </ul>
            </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TelegramPage;