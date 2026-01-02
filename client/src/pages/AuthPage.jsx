import React, { useState } from 'react';
import {
  Loader2,
  ArrowLeft,
  Mail,
  Lock,
  AlertTriangle,
  BarChart3,
  Globe,
  ShieldCheck // Added import
} from 'lucide-react';

import { extractValidationErrors } from '../utils/formUtils';
import { apiFetch } from '../utils/api';

/* --- Internal UI Components --- */

const InputField = ({ label, error, icon: Icon, ...props }) => (
  <div className="space-y-2">
    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">
      {label} {props.required && <span className="text-indigo-500">*</span>}
    </label>
    <div className={`relative group transition-all duration-300 ${error ? 'animate-shake' : ''}`}>
      <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 ${error ? 'text-red-400' : 'text-gray-500 group-focus-within:text-indigo-400'}`}>
        {Icon && <Icon size={18} />}
      </div>
      <input
        className={`
          w-full bg-[#0F111A] text-white placeholder-gray-600 
          border rounded-xl py-4 pl-11 pr-4 text-sm 
          focus:outline-none focus:ring-1 transition-all duration-300
          ${error
            ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
            : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/20 hover:border-white/20'
          }
        `}
        {...props}
      />
    </div>
    {error && (
      <div className="flex items-center gap-1.5 text-red-400 text-xs pl-1 animate-in fade-in slide-in-from-top-1">
        <AlertTriangle size={12} />
        <span>{error}</span>
      </div>
    )}
  </div>
);

const AuthPage = ({ onLoginSuccess, onBack, onNavigateToSignup, triggerConfetti}) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const field = e.target.id;
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setGlobalError('');
    setFieldErrors({});

    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.details) {
          const errors = extractValidationErrors(data);
          setFieldErrors(errors);
        } else {
          throw new Error(data.error || 'Login failed. Please check your credentials.');
        }
        return;
      }

      // Success
      triggerConfetti();
      localStorage.setItem('token', data.token);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      onLoginSuccess();

    } catch (err) {
      setGlobalError(err.message || 'Cannot connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] flex font-sans text-white">

      {/* --- LEFT SIDE: BRANDING & DASHBOARD PREVIEW --- */}
      <div className="hidden lg:flex w-1/2 relative bg-[#08090F] overflow-hidden flex-col justify-between p-16 border-r border-white/5">

        {/* Background FX */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* The Container */}
            <rect width="100" height="100" rx="20" fill="#0F111A" />

            {/* The Solid Block (Left) */}
            <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dev)" />

            {/* The Chevron (Right) */}
            <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />

            <defs>
              <linearGradient id="grad-dev" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" /> {/* Indigo */}
                <stop offset="1" stopColor="#3b82f6" /> {/* Blue */}
              </linearGradient>
            </defs>
          </svg>
          <span className="text-xl font-bold tracking-tight">Kwalify<span className="text-indigo-400">.AI</span></span>
        </div>

        {/* Value Prop */}
        <div className="relative z-10 max-w-lg">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Return to Command. <br /> Monitor your workforce.
          </h1>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <BarChart3 size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Real-Time Analytics</h3>
                <p className="text-gray-400 text-sm">Track conversations and conversion rates live.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Globe size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Global Reach</h3>
                <p className="text-gray-400 text-sm">Manage campaigns across multiple timezones.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-gray-500">
          © 2025 Kwalify Inc. Enterprise System.
        </div>
      </div>

      {/* --- RIGHT SIDE: LOGIN FORM --- */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 lg:p-24 relative bg-[#050508]">

        {/* Back Button */}
        <button
          onClick={onBack}
          className="relative lg:absolute mb-8 lg:mb-0 lg:top-12 lg:left-12 self-start flex items-center gap-2 text-gray-500 hover:text-white transition-colors group"
        >
          <div className="p-2 rounded-full bg-white/5 border border-white/5 group-hover:border-white/20 transition-all">
            <ArrowLeft size={16} />
          </div>
          <span className="text-sm font-medium">Back</span>
        </button>

        <div className="max-w-md w-full mx-auto">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-400">Enter your credentials to access the dashboard.</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>

            {/* Global Error */}
            {globalError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="font-medium">{globalError}</span>
              </div>
            )}

            <InputField
              id="email"
              label="Work Email"
              placeholder="name@company.com"
              type="email"
              data-clarity-unmask="true"
              value={formData.email}
              onChange={handleChange}
              error={fieldErrors.email}
              icon={Mail}
              required
            />

            <div className="space-y-1">
              <InputField
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                error={fieldErrors.password}
                icon={Lock}
                required
              />
              <div className="flex justify-end">
                <button type="button" className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 transition-colors">
                  Forgot Password?
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 border border-indigo-500/50 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In'}
              </button>
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={onNavigateToSignup}
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  Create one
                </button>
              </p>
            </div>
          </form>

          {/* ADDED: Encryption Footer */}
          <div className="mt-12 pt-6 border-t border-white/5 flex justify-center items-center gap-2 text-gray-600 text-xs">
            <ShieldCheck size={14} className="text-green-500/60" />
            <span>Bank-grade AES-256 Encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;