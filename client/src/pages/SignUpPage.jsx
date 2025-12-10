import React, { useState } from 'react';
import { Bot, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
// 1. Import your professional tools
import Input from '../components/ui/Input'; 
import { extractValidationErrors } from '../utils/formUtils';

import { apiFetch } from '../utils/api';

const SignUpPage = ({ onNavigateToLogin, onBack }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  
  // 2. Separate Global Errors (Network) from Field Errors (Validation)
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    // Clear the specific error when user starts typing again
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

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setGlobalError('');
    setFieldErrors({}); // Clear previous errors

    try {
      const response = await apiFetch('/api/auth/signup', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // 3. Handle Zod Validation Errors
        if (response.status === 400 && data.details) {
          const errors = extractValidationErrors(data);
          setFieldErrors(errors);
        } else {
          // Handle Generic Errors (e.g. "Email already exists")
          throw new Error(data.error || 'Signup failed.');
        }
        return; // Stop here
      }
      
      // Success Sequence
      setSuccess(true);
      setTimeout(() => {
        onNavigateToLogin();
      }, 1500);
      
    } catch (err) {
      setGlobalError(err.message || 'Cannot connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <Card className="w-full max-w-md relative z-10 bg-gray-950 border-gray-800">
        
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-full transition-all"
          type="button"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center mb-8 mt-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/20">
            <Bot className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <p className="text-gray-400 text-sm mt-2">Deploy your first AI agent in minutes.</p>
        </div>

        {/* Success Banner */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-400 text-sm animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-medium">Account created! Redirecting to login...</span>
          </div>
        )}

        {/* Global Error Banner */}
        {globalError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-medium">{globalError}</span>
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSignup}>
          {/* 4. Use new Input component with error props */}
          <Input 
            id="name"
            label="Full Name" 
            placeholder="John Doe" 
            value={formData.name}
            onChange={handleChange}
            error={fieldErrors.name} // <--- Shows red border + message
            required
          />

          <Input 
            id="email"
            label="Work Email" 
            placeholder="name@company.com" 
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            required
          />
          
          <Input 
            id="password"
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
            required
          />

          <Button 
            type="submit" 
            className="w-full mt-2"
            disabled={isLoading || success}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Creating Account...</>
            ) : (
              'Sign Up'
            )}
          </Button>
          
          <div className="text-center pt-2">
            <span className="text-sm text-gray-500">Already have an account? </span>
            <button 
              type="button" 
              onClick={onNavigateToLogin} 
              className="text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              Log In
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default SignUpPage;