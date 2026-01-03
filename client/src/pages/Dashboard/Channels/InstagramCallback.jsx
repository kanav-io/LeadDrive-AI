import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import { RefreshCcw, XCircle } from "lucide-react";

const InstagramCallback = () => {
  const [status, setStatus] = useState("Authenticating...");
  const [error, setError] = useState(null);

  useEffect(() => {
    const finalizeConnection = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const channel = new BroadcastChannel('insta_auth');
      
      if (!code) {
        setStatus("Failed: No Code");
        return;
      }

      try {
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
          setStatus("Success!");
          channel.postMessage('refresh_integrations');
          setTimeout(() => window.close(), 1000);
        } else {
          setError(data.error || "Connection failed");
          setStatus("Failed");
          channel.postMessage({ type: 'error', message: data.error || 'Setup failed' });
        }
      } catch (err) {
        setError("Network error occurred");
        channel.postMessage({ type: 'error', message: 'Network connection failed' });
      }
    };

    finalizeConnection();
  }, []);

  return (
    <div className="min-h-screen bg-[#08090F] flex flex-col items-center justify-center text-white font-sans p-6 text-center">
      {!error ? (
        <>
          <RefreshCcw className="w-10 h-10 text-[#FCAF45] animate-spin mb-4" />
          <h2 className="text-lg font-bold tracking-tight">{status}</h2>
          <p className="text-gray-500 text-xs mt-2 uppercase tracking-widest">Securing Connection</p>
        </>
      ) : (
        <>
          <XCircle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-red-400 mb-2">Connection Failed</h2>
          <div className="bg-white/5 p-4 rounded-lg border border-white/10 max-w-md">
            <p className="text-gray-300 text-sm font-mono break-all">
              {JSON.stringify(error)}
            </p>
          </div>
          <button 
            onClick={() => window.close()} 
            className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-bold transition-colors"
          >
            Close Window
          </button>
        </>
      )}
    </div>
  );
};

export default InstagramCallback;