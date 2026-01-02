import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Zap,
  Check,
  Mail,
  Lock,
  User,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RefreshCcw 
} from 'lucide-react';
import { apiFetch } from '../utils/api';
import { extractValidationErrors } from '../utils/formUtils';

/* --- ASSETS: LOGOS --- */
const GoogleLogo = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const MicrosoftLogo = () => (
  <svg className="w-5 h-5" viewBox="0 0 23 23">
    <path fill="#f3f3f3" d="M0 0h23v23H0z"/>
    <path fill="#f35325" d="M1 1h10v10H1z"/>
    <path fill="#81bc06" d="M12 1h10v10H12z"/>
    <path fill="#05a6f0" d="M1 12h10v10H1z"/>
    <path fill="#ffba08" d="M12 12h10v10H12z"/>
  </svg>
);

const SlackLogo = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#E01E5A" d="M5.042 15.165a2.528 2.528 0 1 0 2.52 2.523V15.165H5.042Zm8.413 0a2.528 2.528 0 1 0 2.52 2.523V15.165h-2.52Zm0-8.413a2.528 2.528 0 1 0 2.52-2.52V6.752h-2.52Z"/>
    <path fill="#36C5F0" d="M2.52 6.752a2.528 2.528 0 1 0 2.523 2.52v-2.52H2.52Zm8.413 0a2.528 2.528 0 1 0 2.523 2.52v-2.52h-2.523Zm8.413 0a2.528 2.528 0 1 0 2.52 2.52v-2.52h-2.52Z"/>
    <path fill="#2EB67D" d="M15.165 5.042a2.528 2.528 0 1 0-2.523-2.52v2.52h2.523Zm0 8.413a2.528 2.528 0 1 0-2.52 2.523H6.752V10.933Z"/>
    <path fill="#ECB22E" d="M6.752 2.52a2.528 2.528 0 1 0-2.52 2.523H6.752V2.52Zm0 8.413a2.528 2.528 0 1 0-2.52 2.523H6.752V10.933Z"/>
  </svg>
);

/* --- INPUT COMPONENT --- */
const InputField = ({ label, error, icon: Icon, disabled, ...props }) => (
  <div className="space-y-1.5">
    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
      {label} {props.required && <span className="text-indigo-500">*</span>}
    </label>
    <div className={`relative group transition-all duration-300 ${error ? 'animate-shake' : ''}`}>
      <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300 ${error ? 'text-red-400' : 'text-gray-500 group-focus-within:text-indigo-400'}`}>
        {Icon && <Icon size={18} />}
      </div>
      <input
        disabled={disabled}
        className={`
          w-full bg-[#0F111A] text-white placeholder-gray-600 
          border rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium
          focus:outline-none focus:ring-1 transition-all duration-300
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-900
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

/* --- NEW: OTP 6-BOX COMPONENT --- */
const OTPInput = ({ value, onChange, error }) => {
  const inputs = useRef([]);

  // Split string into array for inputs, pad with empty strings
  const otpArray = value.split('').concat(new Array(6).fill('')).slice(0, 6);

  const handleInput = (e, index) => {
    const val = e.target.value;
    
    // Check if it's a number
    if (!/^\d*$/.test(val)) return;

    const newOtp = value.split('');
    
    // Handle typing a single digit
    if (val.length === 1) {
      newOtp[index] = val;
      onChange(newOtp.join(''));
      if (index < 5) inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Handle Backspace
    if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
      inputs.current[index - 1].focus();
      const newOtp = value.split('');
      newOtp[index - 1] = ''; // Clear previous
      onChange(newOtp.join(''));
    } else if (e.key === 'Backspace' && otpArray[index]) {
      const newOtp = value.split('');
      newOtp[index] = '';
      onChange(newOtp.join(''));
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '');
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

const SignUpPage = ({ onNavigateToLogin, onBack }) => {
  // State: 'details' | 'otp' | 'success'
  const [step, setStep] = useState('details');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    otp: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // --- Resend Timer State ---
  const [resendTimer, setResendTimer] = useState(0);

  // --- Handle Timer Countdown ---
  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleChange = (field, value) => {
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  /* --- STEP 1: SIGNUP (Request OTP) --- */
  const handleSignup = async (e) => {
    if (e) e.preventDefault();
    if (resendTimer > 0) return;

    setIsLoading(true);
    setGlobalError('');
    setFieldErrors({});

    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        })
      });
      
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 400 && data.details) {
          setFieldErrors(extractValidationErrors(data));
        } else {
          throw new Error(data.error || 'Signup failed');
        }
        return;
      }

      setStep('otp');
      setResendTimer(90);

    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendTimer > 0) return; 
    await handleSignup(); 
  };

  /* --- STEP 2: VERIFY OTP --- */
  const handleVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setGlobalError('');
    setFieldErrors({});

    try {
      const res = await apiFetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp
        })
      });
      
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 400 && data.details) {
          setFieldErrors(extractValidationErrors(data));
        } else {
          throw new Error(data.error || 'Verification failed');
        }
        return;
      }

      setStep('success');
      setTimeout(() => {
        onNavigateToLogin();
      }, 2000);

    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] w-full bg-[#050508] flex font-sans text-white overflow-hidden">

      {/* --- LEFT SIDE (Hidden on Mobile) --- */}
      <div className="hidden lg:flex w-1/2 relative bg-[#08090F] flex-col justify-between p-12 border-r border-white/5">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px]"></div>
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
            Your Digital Sales Team <br /> is ready to deploy.
          </h1>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Zap size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Instant Setup</h3>
                <p className="text-gray-400 text-sm">Connect WhatsApp & Instagram in minutes.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                <Check size={20} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Auto-Qualification</h3>
                <p className="text-gray-400 text-sm">Filter leads before they reach your CRM.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-gray-500">
          © 2025 Kwalify Inc. Enterprise System.
        </div>
      </div>

      {/* --- RIGHT SIDE (Scrollable & Responsive) --- */}
      <div className="w-full lg:w-1/2 h-full bg-[#050508] relative overflow-y-auto">
        
        <button
          onClick={step === 'otp' ? () => setStep('details') : onBack}
          className="absolute z-20 top-6 left-6 lg:top-10 lg:left-10 flex items-center gap-2 text-gray-500 hover:text-white transition-colors group"
        >
          <div className="p-2 rounded-full bg-white/5 border border-white/5 group-hover:border-white/20 transition-all">
            <ArrowLeft size={16} />
          </div>
          <span className="text-sm font-medium">
            {step === 'otp' ? 'Change Email' : 'Back'}
          </span>
        </button>

        <div className="min-h-full w-full flex flex-col justify-center items-center p-6 lg:p-12">
          
          <div className="w-full max-w-[400px] mx-auto pt-16 lg:pt-0">
            
            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                {step === 'otp' ? 'Verify Email' : 'Get Started'}
              </h2>
              <p className="text-gray-400 text-sm">
                {step === 'otp' ? `Enter code sent to ${formData.email}` : 'Create your enterprise account.'}
              </p>
            </div>

            {step === 'success' ? (
               <div className="p-10 bg-[#0F111A] border border-green-500/20 rounded-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4 text-green-500 ring-4 ring-green-500/5">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Account Created!</h3>
                <p className="text-gray-400 mb-6 text-sm">Redirecting to login...</p>
                <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
              </div>
            ) : (
              <form 
                onSubmit={step === 'details' ? handleSignup : handleVerify} 
                className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500"
              >
                
                {globalError && (
                  <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm animate-in slide-in-from-top-2">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span className="font-medium">{globalError}</span>
                  </div>
                )}

                {step === 'details' && (
                  <>
                    <InputField
                      label="Full Name"
                      placeholder="Ex. Sarah Jenkins"
                      type="text"
                      required
                      icon={User}
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      error={fieldErrors.name}
                      /* ADDED: Disabled while timer runs */
                      disabled={isLoading || resendTimer > 0}
                    />

                    <InputField
                      label="Work Email"
                      placeholder="name@company.com"
                      type="email"
                      required
                      icon={Mail}
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      error={fieldErrors.email}
                      /* ADDED: Disabled while timer runs */
                      disabled={isLoading || resendTimer > 0}
                    />

                    <InputField
                      label="Set Password"
                      placeholder="••••••••"
                      type="password"
                      required
                      icon={Lock}
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      error={fieldErrors.password}
                      /* ADDED: Disabled while timer runs */
                      disabled={isLoading || resendTimer > 0}
                    />
                  </>
                )}

                {step === 'otp' && (
                  <>
                     {/* ADDED: New 6-box input component */}
                     <OTPInput 
                        value={formData.otp}
                        onChange={(val) => handleChange('otp', val)}
                        error={fieldErrors.otp}
                     />
                    
                   <div className="flex justify-center mt-4">
                      <button
                        type="button" 
                        onClick={handleResendCode}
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
                  </>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={
                      isLoading || 
                      (step === 'details' && (!formData.email || !formData.password || !formData.name || resendTimer > 0)) || 
                      (step === 'otp' && formData.otp.length < 6)
                    }
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] border border-indigo-500/50 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : step === 'otp' ? (
                      'Verify Account'
                    ) : resendTimer > 0 ? (
                      `Wait ${resendTimer}s to retry`
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>

              </form>
            )}

            {step === 'details' && (
              <div className="mt-8 pt-6 border-t border-white/5">
                <p className="text-center text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-4">
                  Compatible with
                </p>
                <div className="flex justify-center gap-6 opacity-80 cursor-default select-none">
                  <div className="flex items-center gap-2 transition-opacity hover:opacity-100">
                     <GoogleLogo />
                     <span className="text-xs text-gray-400 font-medium hidden sm:block">Google</span>
                  </div>
                  <div className="flex items-center gap-2 transition-opacity hover:opacity-100">
                     <MicrosoftLogo />
                     <span className="text-xs text-gray-400 font-medium hidden sm:block">Microsoft</span>
                  </div>
                  <div className="flex items-center gap-2 transition-opacity hover:opacity-100">
                     <SlackLogo />
                     <span className="text-xs text-gray-400 font-medium hidden sm:block">Slack</span>
                  </div>
                </div>
              </div>
            )}

            <div className="text-center mt-6">
              <p className="text-sm text-gray-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={onNavigateToLogin}
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors hover:underline"
                >
                  Log in
                </button>
              </p>
            </div>

            <div className="mt-6 flex justify-center items-center gap-2 text-gray-600 text-xs opacity-60">
              <ShieldCheck size={12} className="text-green-500" />
              <span>Bank-grade AES-256 Encryption</span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;