import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/DashboardLayout';
import InstagramCallback from './pages/Dashboard/Channels/InstagramCallback';
import { apiFetch } from './utils/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    if (window.location.pathname.includes('/integrations/instagram/callback')) {
      return 'callback';
    }
    return localStorage.getItem('token') ? 'dashboard' : 'landing';
  });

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

  const navigateToLogin = () => setCurrentPage('auth');
  const navigateToSignup = () => setCurrentPage('signup');
  const navigateToDashboard = () => setCurrentPage('dashboard');
  const navigateToLanding = () => {
    localStorage.removeItem('token');
    setCurrentPage('landing');
  };

  return (
    <>
      {currentPage === 'landing' && (
        <LandingPage onLogin={navigateToLogin} onSignup={navigateToSignup} />
      )}
      
      {currentPage === 'signup' && (
        <SignUpPage onNavigateToLogin={navigateToLogin} onBack={navigateToLanding} />
      )}
      
      {currentPage === 'auth' && (
        <AuthPage onLoginSuccess={navigateToDashboard} onBack={navigateToLanding} onNavigateToSignup={navigateToSignup} />
      )}
      
      {currentPage === 'dashboard' && (
        <Dashboard onLogout={navigateToLanding} />
      )}

      {currentPage === 'callback' && (
        <InstagramCallback onComplete={navigateToDashboard} />
      )}
    </>
  );
}