import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import { Loader2, XCircle, CheckCircle, Instagram } from "lucide-react";

const InstagramCallback = () => {
  const [status, setStatus] = useState("initializing");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const finalizeConnection = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const channel = new BroadcastChannel('insta_auth');
      
      if (!code) {
        setStatus("error");
        setErrorMessage("Authorization code missing from Instagram.");
        return;
      }

      try {
        setStatus("loading");
        const token = localStorage.getItem('token');
        
        const res = await apiFetch('/api/client/integrations/instagram/connect', {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json' 
          },
          body: JSON.stringify({ code })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
          setStatus("success");
          channel.postMessage('refresh_integrations');
          // Keep the success screen for 1.5s so the user sees the green check
          setTimeout(() => window.close(), 1500);
        } else {
          setStatus("error");
          setErrorMessage(data.error || "Failed to connect account.");
          channel.postMessage({ type: 'error', message: data.error || 'Setup failed' });
        }
      } catch (err) {
        setStatus("error");
        setErrorMessage("Network connection lost. Please try again.");
        channel.postMessage({ type: 'error', message: 'Network connection failed' });
      }
    };

    finalizeConnection();
  }, []);

  return (
    <div className="min-h-screen bg-[#08090F] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#FCAF45] opacity-10 blur-[100px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600 opacity-10 blur-[100px] rounded-full animate-pulse delay-75"></div>

      {/* Main Glass Card */}
      <div className="relative z-10 w-full max-w-sm mx-4 p-8 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col items-center text-center transition-all duration-500">
        
        {/* --- STATE: LOADING --- */}
        {(status === 'initializing' || status === 'loading') && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="relative mb-6">
              {/* Spinning Ring */}
              <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#FCAF45] animate-spin"></div>
              {/* Static Icon */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-600 p-[2px] flex items-center justify-center">
                <div className="w-full h-full bg-[#08090F] rounded-full flex items-center justify-center">
                  <Instagram className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
            
            <h2 className="text-xl font-bold text-white mb-2">Connecting...</h2>
            <p className="text-gray-400 text-sm">Verifying credentials with Meta</p>
          </div>
        )}

        {/* --- STATE: SUCCESS --- */}
        {status === 'success' && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Connected!</h2>
            <p className="text-gray-400 text-sm">Redirecting you back to dashboard...</p>
          </div>
        )}

        {/* --- STATE: ERROR --- */}
        {status === 'error' && (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300 w-full">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Connection Failed</h2>
            
            <div className="w-full bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-6">
              <p className="text-red-200 text-sm font-medium break-words">
                {errorMessage}
              </p>
            </div>

            <button 
              onClick={() => window.close()} 
              className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-semibold transition-all"
            >
              Close Window
            </button>
          </div>
        )}

      </div>

      {/* Footer Branding */}
      <p className="mt-8 text-white/20 text-xs tracking-widest uppercase font-semibold">
        Secure Handshake
      </p>
    </div>
  );
};

export default InstagramCallback;