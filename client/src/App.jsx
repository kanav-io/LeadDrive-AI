import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/DashboardLayout';


export default function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    // 1. Check if token exists in storage
    const savedToken = localStorage.getItem('token');
    
    // 2. If yes, go straight to dashboard. If no, go to landing.
    return savedToken ? 'dashboard' : 'landing';
  });

  const navigateToLogin = () => setCurrentPage('auth');
  const navigateToSignup = () => setCurrentPage('signup');
  const navigateToDashboard = () => setCurrentPage('dashboard');
  const navigateToLanding = () => setCurrentPage('landing');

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