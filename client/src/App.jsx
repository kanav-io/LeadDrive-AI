import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/DashboardLayout';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');

  const navigateToLogin = () => setCurrentPage('auth');
  const navigateToDashboard = () => setCurrentPage('dashboard');
  const navigateToLanding = () => setCurrentPage('landing');

  return (
    <>
      {currentPage === 'landing' && <LandingPage onLogin={navigateToLogin} />}
      {currentPage === 'auth' && <AuthPage onLoginSuccess={navigateToDashboard} onBack={navigateToLanding} />}
      {currentPage === 'dashboard' && <Dashboard onLogout={navigateToLanding} />}
    </>
  );
}
