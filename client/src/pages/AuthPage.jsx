import React, { useState, useRef, useEffect } from 'react';
import {
  Loader2,
  ArrowLeft,
  Mail,
  Lock,
  AlertTriangle,
  BarChart3,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCcw 
} from 'lucide-react';

import { extractValidationErrors } from '../utils/formUtils';
import { apiFetch } from '../utils/api';

const InputField = ({ label, error, icon: Icon, type = 'text', ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
        {label} {props.required && <span className="text-indigo-500">*</span>}
      </label>
      
      <div className={`relative group transition-all duration-300 ${error ? 'animate-shake' : ''}`}>
        <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 ${error ? 'text-red-400' : 'text-gray-500 group-focus-within:text-indigo-400'}`}>
          {Icon && <Icon size={18} />}
        </div>

        <input
          type={isPassword ? (showPassword ? 'text' : 'password') : type}
          className={`
            w-full bg-[#0F111A] text-white placeholder-gray-600 
            border rounded-xl py-3.5 pl-11 
            ${isPassword ? 'pr-12' : 'pr-4'}
            text-sm font-medium
            focus:outline-none focus:ring-1 transition-all duration-300
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error
              ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
              : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/20 hover:border-white/20'
            }
          `}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-indigo-400 transition-colors focus:outline-none"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-red-400 text-xs pl-1 animate-in fade-in slide-in-from-top-1">
          <AlertTriangle size={12} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const OTPInput = ({ value, onChange, error }) => {
  const inputs = useRef([]);
  const otpArray = value.split('').concat(new Array(6).fill('')).slice(0, 6);

  const handleInput = (e, index) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return; 

    const newOtp = value.split('');
    if (val.length === 1) {
      newOtp[index] = val;
      onChange(newOtp.join(''));
      if (index < 5) inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
      inputs.current[index - 1].focus();
      const newOtp = value.split('');
      newOtp[index - 1] = ''; 
      onChange(newOtp.join(''));
    } else if (e.key === 'Backspace' && otpArray[index]) {
      const newOtp = value.split('');
      newOtp[index] = '';
      onChange(newOtp.join(''));
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData) onChange(pastedData);
  };

  return (
    <div className="space-y-1.5">
       <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
        Verification Code <span className="text-indigo-500">*</span>
      </label>
      <div className={`flex justify-between gap-2 ${error ? 'animate-shake' : ''}`}>
        {otpArray.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputs.current[index] = el)}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleInput(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            className={`
              w-full h-12 text-center text-lg font-bold
              bg-[#0F111A] text-white 
              border rounded-xl focus:outline-none focus:ring-1 transition-all duration-300
              ${error
                ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/20 hover:border-white/20'
              }
            `}
          />
        ))}
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-red-400 text-xs pl-1 animate-in fade-in slide-in-from-top-1">
          <AlertTriangle size={12} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const AuthPage = ({ onLoginSuccess, onBack, onNavigateToSignup, triggerConfetti }) => {
  const [view, setView] = useState('login'); 
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [resetData, setResetData] = useState({ email: '', otp: '', newPassword: '', token: '' });
  const [resendTimer, setResendTimer] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (successMsg || globalError) {
      const timer = setTimeout(() => {
        setSuccessMsg('');
        setGlobalError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg, globalError]);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const clearMessages = () => {
    setGlobalError('');
    setSuccessMsg('');
    setFieldErrors({});
  };

  const switchView = (newView) => {
    clearMessages();
    setView(newView);
  };

  const startResetFlow = () => {
    clearMessages();
    setResetData({ email: '', otp: '', newPassword: '', token: '' });
    setView('reset_email');
  };

  const handleChange = (e, isReset = false) => {
    const field = e.target.id;
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    if (isReset) {
      setResetData({ ...resetData, [field]: e.target.value });
    } else {
      setFormData({ ...formData, [field]: e.target.value });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    clearMessages();

    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.details) {
          setFieldErrors(extractValidationErrors(data));
        } else {
          throw new Error(data.error || 'Login failed');
        }
        return;
      }

      triggerConfetti();
      localStorage.setItem('token', data.token);
      if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess();

    } catch (err) {
      setGlobalError(err.message || 'Cannot connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (resendTimer > 0) return;

    setIsLoading(true);
    clearMessages();

    try {
      const res = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetData.email }),
      });

      if (!res.ok) {
        if (res.status === 429) {
           const data = await res.json();
           throw new Error(data.error || 'Please wait before resending');
        }
        throw new Error('Failed to send request');
      }
      
      setResetData(prev => ({ ...prev, otp: '' }));
      switchView('reset_otp');
      setSuccessMsg(`Code sent to ${resetData.email}`);
      setResendTimer(60); 

    } catch (err) {
      setGlobalError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    clearMessages();

    try {
      const res = await apiFetch('/api/auth/verify-reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetData.email, otp: resetData.otp }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Invalid Code');

      setResetData(prev => ({ ...prev, token: data.resetToken }));
      switchView('reset_new_pass');
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    clearMessages();

    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resetToken: resetData.token, 
          newPassword: resetData.newPassword 
        }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        if (res.status === 400 && data.details) {
          setFieldErrors(extractValidationErrors(data));
        } else {
          throw new Error(data.error || 'Failed to reset');
        }
        return;
      }

      setFormData({ email: '', password: '' });
      setView('reset_success');
      setSuccessMsg(''); 
      setTimeout(() => {
        switchView('login');
        setResetData({ email: '', otp: '', newPassword: '', token: '' });
      }, 2000);

    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] w-full bg-[#050508] flex font-sans text-white overflow-hidden">

      <div className="hidden lg:flex w-1/2 relative bg-[#08090F] flex-col justify-between p-12 border-r border-white/5">
        
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none">
            <rect width="100" height="100" rx="20" fill="#0F111A" />
            <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dev)" />
            <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />
            <defs>
              <linearGradient id="grad-dev" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" /> 
                <stop offset="1" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-xl font-bold tracking-tight">Kwalify<span className="text-indigo-400">.AI</span></span>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Return to Command <br /> Monitor your workforce
          </h1>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <BarChart3 size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Real-Time Analytics</h3>
                <p className="text-gray-400 text-sm">Track conversations and conversion rates live</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Globe size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Global Reach</h3>
                <p className="text-gray-400 text-sm">Manage campaigns across multiple timezones</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-gray-500">
          © 2025 Kwalify Inc. Enterprise System
        </div>
      </div>

      <div className="w-full lg:w-1/2 h-full bg-[#050508] relative overflow-y-auto">

        <button
          onClick={() => {
            if (view === 'login') onBack();
            else switchView('login');
          }}
          className="absolute z-20 top-6 left-6 lg:top-10 lg:left-10 flex items-center gap-2 text-gray-500 hover:text-white transition-colors group"
        >
          <div className="p-2 rounded-full bg-white/5 border border-white/5 group-hover:border-white/20 transition-all">
            <ArrowLeft size={16} />
          </div>
          <span className="text-sm font-medium">
             {view === 'login' ? 'Back' : 'Back to Login'}
          </span>
        </button>

        <div className="min-h-full w-full flex flex-col justify-center items-center p-6 lg:p-12">
          
          <div className="w-full max-w-[400px] mx-auto pt-16 lg:pt-0">
            
            {globalError && (
              <div className="mb-6 p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="font-medium">{globalError}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3 text-green-400 text-sm animate-in fade-in slide-in-from-top-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="font-medium">{successMsg}</span>
              </div>
            )}

            {view === 'reset_success' ? (
               <div className="p-10 bg-[#0F111A] border border-green-500/20 rounded-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4 text-green-500 ring-4 ring-green-500/5">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Password Reset Successfully!</h3>
                <p className="text-gray-400 mb-6 text-sm">Redirecting to login...</p>
                <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
              </div>
            ) : null}

            {view === 'login' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8 text-center lg:text-left">
                  <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                  <p className="text-gray-400 text-sm">Enter your credentials to access the dashboard</p>
                </div>

                <form className="space-y-4" onSubmit={handleLogin}>
                  <InputField
                    id="email"
                    label="Work Email"
                    placeholder="name@company.com"
                    type="email"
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
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      error={fieldErrors.password}
                      icon={Lock}
                      required
                    />
                    <div className="flex justify-end">
                      <button 
                        type="button" 
                        onClick={startResetFlow} 
                        className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] border border-indigo-500/50 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                    >
                      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In'}
                    </button>
                  </div>
                </form>

                <div className="text-center mt-6">
                  <p className="text-sm text-gray-500">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={onNavigateToSignup}
                      className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors hover:underline"
                    >
                      Create one
                    </button>
                  </p>
                </div>
              </div>
            )}

            {view === 'reset_email' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8 text-center lg:text-left">
                  <h2 className="text-3xl font-bold text-white mb-2">Reset Password</h2>
                  <p className="text-gray-400 text-sm">Enter your email to receive a verification code</p>
                </div>
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <InputField
                    id="email"
                    label="Registered Email"
                    placeholder="name@company.com"
                    type="email"
                    value={resetData.email}
                    onChange={(e) => handleChange(e, true)}
                    icon={Mail}
                    required
                  />
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading || resendTimer > 0}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] border border-indigo-500/50 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                    >
                      {isLoading ? (
                         <Loader2 className="animate-spin" />
                      ) : resendTimer > 0 ? (
                         `Wait ${resendTimer}s to retry`
                      ) : (
                         'Send Verification Code'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {view === 'reset_otp' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8 text-center lg:text-left">
                  <h2 className="text-3xl font-bold text-white mb-2">Check your Inbox</h2>
                  <p className="text-gray-400 text-sm">We sent a 6-digit code to <span className="text-indigo-400">{resetData.email}</span></p>
                </div>
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  
                  <OTPInput 
                    value={resetData.otp}
                    onChange={(val) => {
                      setResetData(prev => ({ ...prev, otp: val }));
                      if (globalError) setGlobalError('');
                    }}
                    error={globalError} 
                  />

                  <div className="flex justify-center mt-2">
                      <button
                        type="button" 
                        onClick={handleSendOtp}
                        disabled={resendTimer > 0 || isLoading}
                        className={`text-xs flex items-center gap-2 transition-colors
                          ${resendTimer > 0 
                            ? 'text-gray-600 cursor-not-allowed' 
                            : 'text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer'
                          }`}
                      >
                        {isLoading ? (
                           <Loader2 size={12} className="animate-spin" />
                        ) : (
                           <RefreshCcw size={12} className={resendTimer > 0 ? '' : 'group-hover:rotate-180 transition-transform duration-500'} />
                        )}
                        
                        {resendTimer > 0 
                          ? `Resend code in ${resendTimer}s` 
                          : 'Resend Verification Code'
                        }
                      </button>
                   </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading || resetData.otp.length < 6}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] border border-indigo-500/50 transition-all duration-300 flex items-center justify-center gap-2 text-sm disabled:cursor-not-allowed"
                    >
                      {isLoading ? <Loader2 className="animate-spin" /> : 'Verify Code'}
                    </button>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => switchView('reset_email')}
                    className="w-full text-center text-xs text-gray-500 hover:text-gray-300 mt-2"
                  >
                    Wrong email? Click here to change
                  </button>
                </form>
              </div>
            )}

            {view === 'reset_new_pass' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="mb-8 text-center lg:text-left">
                  <h2 className="text-3xl font-bold text-white mb-2">Secure Account</h2>
                  <p className="text-gray-400 text-sm">Create a new, strong password</p>
                </div>
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <InputField
                    id="newPassword"
                    label="New Password"
                    placeholder="Minimum 8 characters"
                    type="password"
                    value={resetData.newPassword}
                    onChange={(e) => handleChange(e, true)}
                    icon={Lock}
                    required
                    error={fieldErrors.newPassword}
                  />
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/25 border border-green-500/50 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      {isLoading ? <Loader2 className="animate-spin" /> : 'Reset Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-white/5 flex justify-center items-center gap-2 text-gray-600 text-xs opacity-60">
              <ShieldCheck size={12} className="text-green-500" />
              <span>Bank-grade AES-256 Encryption</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;