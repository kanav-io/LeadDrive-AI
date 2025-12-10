import React, { useState } from 'react';
import { Bot, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
// 1. Import Professional Tools
import Input from '../components/ui/Input'; 
import { extractValidationErrors } from '../utils/formUtils';
import { apiFetch } from '../utils/api';

const AuthPage = ({ onLoginSuccess, onBack }) => {
  // 2. Standardize State (Email & Password only - Name is not needed for Login)
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  
  // 3. Separate Global Errors (Network) from Field Errors (Validation)
  const [globalError, setGlobalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const field = e.target.id;
    // Clear specific error when user types to improve UX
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
    setFieldErrors({}); // Clear previous errors

    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // 4. Smart Error Handling
        if (response.status === 400 && data.details) {
          // Validation Error (e.g. "Invalid Email") -> Map to fields
          const errors = extractValidationErrors(data);
          setFieldErrors(errors);
        } else {
          // Logic Error (e.g. "Wrong Password") -> Show global banner
          throw new Error(data.error || 'Login failed. Please check your credentials.');
        }
        return; 
      }

      // --- SUCCESS ---
      localStorage.setItem('token', data.token);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      onLoginSuccess();

    } catch (err) {
      // Network or Server Error
      setGlobalError(err.message || 'Cannot connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <Card className="w-full max-w-md relative z-10 bg-gray-950 border-gray-800">
        
        {/* Back Button */}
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
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="text-gray-400 text-sm mt-2">Log in to manage your AI workforce.</p>
        </div>

        {/* Global Error Banner (for generic failures like Network Error) */}
        {globalError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-medium">{globalError}</span>
          </div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>

          {/* 5. Use Professional Input Components */}
          <Input 
            id="email"
            label="Work Email" 
            placeholder="name@company.com" 
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email} // <--- Triggers red border & text
            required
          />
          
          <Input 
            id="password"
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password} // <--- Triggers red border & text
            required
          />

          <Button 
            type="submit" 
            className="w-full mt-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Authenticating...</>
            ) : (
              'Log In to Dashboard'
            )}
          </Button>
          
          <div className="text-center pt-2">
            <button 
              type="button" 
              onClick={onBack} 
              className="text-sm text-gray-500 hover:text-white transition-colors"
            >
              Cancel and go back
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AuthPage;