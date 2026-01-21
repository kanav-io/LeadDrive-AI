import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/DashboardLayout';
import PrivacyPage from './pages/PrivacyPage';
import InstagramCallback from './pages/Dashboard/Channels/InstagramCallback';
import { apiFetch } from './utils/api';

// --- Console Security Warning ---
const kwalifyLogo = `
██╗  ██╗██╗    ██╗ █████╗ ██╗     ██╗███████╗██╗   ██╗
██║ ██╔╝██║    ██║██╔══██╗██║     ██║██╔════╝╚██╗ ██╔╝
█████╔╝ ██║ █╗ ██║███████║██║     ██║█████╗   ╚████╔╝ 
██╔═██╗ ██║███╗██║██╔══██║██║     ██║██╔══╝    ╚██╔╝  
██║  ██╗╚███╔███╔╝██║  ██║███████╗██║██║        ██║   
╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚══════╝╚═╝╚═╝        ╚═╝   
`;

const logoStyle = `color: #6366f1; font-family: monospace; font-weight: bold; font-size: 12px; line-height: 1; white-space: pre;`;
const instaStopStyle = `color: red; font-size: 50px; font-weight: bold; font-family: sans-serif; text-shadow: 1px 1px 0 #000;`;
const instaTextStyle = `font-size: 18px; font-weight: bold; line-height: 1.5; font-family: sans-serif;`;

console.log(`%c${kwalifyLogo}`, logoStyle);
console.log("%cStop!", instaStopStyle);
console.log("%cThis is a browser feature intended for developers.", instaTextStyle);

export default function App() {
  // --- State Management ---
  const [showGravitySequence, setShowGravitySequence] = useState(false);
  const [showFinalMessage, setShowFinalMessage] = useState(false);

  const [currentPage, setCurrentPage] = useState(() => {
    const path = window.location.pathname;
    if (path === '/privacy') return 'privacy';
    if (path.includes('/integrations/instagram/callback')) return 'callback';
    return localStorage.getItem('token') ? 'dashboard' : 'landing';
  });

  // --- Visual Effects Triggers ---
  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#ffffff', '#4f46e5'],
      zIndex: 9999,
    });
  };

  const triggerSnap = () => {
    const elements = document.querySelectorAll('.card, button, input, h1, h2, p, .p-6, span, img');
    document.body.style.transition = "filter 2.5s ease-in-out";
    document.body.style.filter = "grayscale(100%) contrast(1.2)";

    elements.forEach((el) => {
      const delay = Math.random() * 1000;
      setTimeout(() => el.classList.add('snap-active'), delay);
    });

    setTimeout(() => {
      document.body.style.filter = "none";
      elements.forEach((el) => el.classList.remove('snap-active'));
    }, 5000);
  };

  const triggerGravity = () => {
    setShowGravitySequence(true);
    const elements = document.querySelectorAll('p, h1, h2, h3, button, img, input, .card, span, div.shadow-md');

    elements.forEach((el) => {
      const randomRotation = (Math.random() * 60 - 30) + "deg";
      const randomDelay = Math.random() * 1000;

      el.style.setProperty('--fall-rotate', randomRotation);
      el.style.transitionDelay = `${randomDelay}ms`;
      el.classList.add('gravity-fall');
    });

    setTimeout(() => setShowFinalMessage(true), 2500);
  };

  // --- Effects ---

  // 1. Unified Keyboard Listener
  useEffect(() => {
    let buffer = "";
    const secretGravity = "capta_i_n";
    const secretSnap = "kwalify_";

    const handleKeyDown = (e) => {
      if (e.key && e.key.length === 1) {
        buffer += e.key.toLowerCase();
        buffer = buffer.slice(-10);

        if (buffer.endsWith(secretGravity)) {
          triggerGravity();
          buffer = "";
        }
        if (buffer.endsWith(secretSnap)) {
          triggerSnap();
          buffer = "";
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 2. Session Verification
  useEffect(() => {
    const verifySession = async () => {
      if (currentPage !== 'dashboard') return;
      const token = localStorage.getItem('token');
      
      if (!token) {
        setCurrentPage('landing');
        return;
      }

      try {
        const res = await apiFetch('/api/client/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Unauthorized');
      } catch (error) {
        localStorage.removeItem('token');
        setCurrentPage('landing');
      }
    };
    verifySession();
  }, [currentPage]);

  // 3. Tab Visibility Handler
  useEffect(() => {
    const originalTitle = "Kwalify.ai | Smart AI Sales";
    const handleVisibilityChange = () => {
      document.title = document.hidden ? "🏃 Come back to Kwalify!" : originalTitle;
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // 4. BROWSER BACK BUTTON LISTENER
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/privacy') {
        setCurrentPage('privacy');
      } else if (path === '/') {
        setCurrentPage('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // --- Navigation Helpers ---
  
  const navigateToLogin = () => setCurrentPage('auth');
  const navigateToSignup = () => setCurrentPage('signup');
  const navigateToDashboard = () => setCurrentPage('dashboard');

  // UPDATED PRIVACY NAV
  const navigateToPrivacy = () => {
    window.history.pushState({}, '', '/privacy');
    window.scrollTo(0, 0);
    setCurrentPage('privacy');
  };

  // UPDATED LANDING NAV
  const navigateToLanding = () => {
    window.history.pushState({}, '', '/');
    window.scrollTo(0, 0);
    setCurrentPage('landing');
  };

  return (
    <>
      {currentPage === 'landing' && (
        <LandingPage 
          onLogin={navigateToLogin} 
          onSignup={navigateToSignup}
          onOpenPrivacy={navigateToPrivacy} 
        />
      )}

      {currentPage === 'privacy' && (
        <PrivacyPage onBack={navigateToLanding} />
      )}

      {currentPage === 'signup' && (
        <SignUpPage onNavigateToLogin={navigateToLogin} onBack={navigateToLanding} />
      )}

      {currentPage === 'auth' && (
        <AuthPage 
          onLoginSuccess={navigateToDashboard} 
          onBack={navigateToLanding} 
          onNavigateToSignup={navigateToSignup} 
          triggerConfetti={triggerConfetti} 
        />
      )}

      {currentPage === 'dashboard' && (
        <Dashboard onLogout={() => {
          localStorage.removeItem('token');
          localStorage.removeItem('kwalify_active_tab');
          navigateToLanding();
        }} />
      )}

      {currentPage === 'callback' && (
        <InstagramCallback onComplete={navigateToDashboard} />
      )}

      {/* --- Secret Gravity Overlay --- */}
      <div className={`void-overlay ${showGravitySequence ? 'active' : ''}`} />

      {showFinalMessage && (
        <div className="final-message-container">
          <p style={{ 
            fontFamily: "'Times New Roman', serif", 
            color: '#ffffff', 
            fontSize: '1.8rem', 
            lineHeight: '1.6', 
            fontStyle: 'italic',
            letterSpacing: '1px'
          }}>
            "Whatever I do, wherever I go... <br/>
            All I care about is you, Captain. 
            <br/><br/>
            It’s you, and only you, that makes everything make sense for me."
          </p>
          
          <span className="heart-pulse">❤️</span>

          <button 
            onClick={() => window.location.reload()}
            style={{
              marginTop: '60px',
              background: 'transparent',
              border: '1px solid #333',
              color: '#555',
              padding: '8px 20px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              transition: '0.3s'
            }}
            onMouseEnter={(e) => {e.target.style.borderColor = '#fff'; e.target.style.color = '#fff'}}
            onMouseLeave={(e) => {e.target.style.borderColor = '#333'; e.target.style.color = '#555'}}
          >
            Back to duty, Captain
          </button>
        </div>
      )}
    </>
  );
}