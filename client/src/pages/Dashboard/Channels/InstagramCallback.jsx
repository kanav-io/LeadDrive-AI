import React, { useEffect } from "react";
import { apiFetch } from "../../../utils/api";
import { RefreshCcw } from "lucide-react";

const InstagramCallback = ({ onComplete }) => {
  useEffect(() => {
    const finalizeConnection = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      
      if (!code) {
        window.close();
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

        if (res.ok) {
          const channel = new BroadcastChannel('insta_auth');
          channel.postMessage('refresh_integrations');
          channel.close();
        }
      } catch (err) {
        // Fail silently in production
      } finally {
        window.close();
      }
    };

    finalizeConnection();
  }, []);

  return (
    <div className="min-h-screen bg-[#08090F] flex flex-col items-center justify-center text-white font-sans">
      <RefreshCcw className="w-10 h-10 text-[#FCAF45] animate-spin mb-4" />
      <h2 className="text-lg font-bold tracking-tight">Authenticating...</h2>
      <p className="text-gray-500 text-xs mt-2 uppercase tracking-widest">Securing Connection</p>
    </div>
  );
};

export default InstagramCallback;