import React, { useState } from 'react';
import { Bot, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import Card from '../components/ui/Card';
import InputGroup from '../components/ui/InputGroup';
import Button from '../components/ui/Button';

const SignUpPage = ({ onNavigateToLogin, onBack }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // --- REAL BACKEND API CALL ---
      // Update this URL to point to your actual backend port/path
      const response = await fetch('api/auth/signup', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // If the server returns a 400/500 error, throw it to the catch block
        // Assumes your backend sends { message: "Error details" }
        throw new Error(data.message || 'Signup failed. Please try again.');
      }
      
      // If successful
      setSuccess(true);
      
      // Wait 1.5s for user to read success message, then redirect
      setTimeout(() => {
        onNavigateToLogin();
      }, 1500);
      
    } catch (err) {
      // Handles network errors (server down) or the error thrown above
      setError(err.message || 'Cannot connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <Card className="w-full max-w-md relative z-10 bg-gray-950 border-gray-800">
        
        {/* Back Button */}
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-full transition-all"
          type="button"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="text-center mb-8 mt-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4">
            <Bot className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <p className="text-gray-400 text-sm mt-2">Deploy your first AI agent in minutes.</p>
        </div>

        {success && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-2 text-emerald-400 text-sm animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            Account created! Redirecting to login...
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm animate-in fade-in">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSignup}>
          <InputGroup 
            id="name"
            label="Full Name" 
            placeholder="John Doe" 
            value={formData.name}
            onChange={handleChange}
            required
          />

          <InputGroup 
            id="email"
            label="Work Email" 
            placeholder="name@company.com" 
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          
          <InputGroup 
            id="password"
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Button 
            type="submit" 
            className="w-full mt-6"
            disabled={isLoading || success}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Creating Account...</>
            ) : (
              'Sign Up'
            )}
          </Button>
          
          <div className="text-center mt-6">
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