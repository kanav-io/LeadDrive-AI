import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/DashboardLayout';
import { apiFetch } from './utils/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    const savedToken = localStorage.getItem('token');
    return savedToken ? 'dashboard' : 'landing';
  });

  // --- NEW: Verify Session on Load ---
  useEffect(() => {
    const verifySession = async () => {
      // Only check if we are on the dashboard
      if (currentPage === 'dashboard') {
        const token = localStorage.getItem('token');
        try {
          // Hit a protected endpoint to see if token is valid
          const res = await apiFetch('/api/client/settings', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          // If 401/403 (Unauthorized), the token is bad -> Log out
          if (!res.ok) {
            throw new Error('Session invalid');
          }
        } catch (error) {
          localStorage.removeItem('token');
          setCurrentPage('landing');
        }
      }
    };
    verifySession();
  }, [currentPage]);
  // -----------------------------------

  const navigateToLogin = () => setCurrentPage('auth');
  const navigateToSignup = () => setCurrentPage('signup');
  const navigateToDashboard = () => setCurrentPage('dashboard');
  const navigateToLanding = () => {
    localStorage.removeItem('token'); // Ensure token is cleared on manual logout
    setCurrentPage('landing');
  };

  return (
    <>
      {currentPage === 'landing' && (
        <LandingPage 
          onLogin={navigateToLogin} 
          onSignup={navigateToSignup} 
        />
      )}
      
      {currentPage === 'signup' && (
        <SignUpPage 
          onNavigateToLogin={navigateToLogin} 
          onBack={navigateToLanding} 
        />
      )}
      
      {currentPage === 'auth' && (
        <AuthPage 
          onLoginSuccess={navigateToDashboard} 
          onBack={navigateToLanding} 
        />
      )}
      
      {currentPage === 'dashboard' && (
        <Dashboard onLogout={navigateToLanding} />
      )}
    </>
  );
}