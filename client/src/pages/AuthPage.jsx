import React, { useState } from 'react';
import { Bot, AlertCircle, Loader2 } from 'lucide-react';
import Card from '../components/ui/Card';
import InputGroup from '../components/ui/InputGroup';
import Button from '../components/ui/Button';

const AuthPage = ({ onLoginSuccess, onBack }) => {
  // 1. State to store what the user types
  const [name, setName] = useState('Agent');
  const [email, setEmail] = useState('AgentX@company.com');
  const [password, setPassword] = useState('secret123');
  
  // 2. State for UI feedback (Loading spinners, Error messages)
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 3. The Integration Function
  const handleLogin = async (e) => {
    e.preventDefault(); // Stop page refresh
    setIsLoading(true); // Show spinner
    setError('');       // Clear old errors

    try {
      // PROXY CALL: This goes to http://localhost:5000/api/login automatically
      const response = await fetch('api/auth/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        // PAYLOAD: Ensure your backend expects "email" and "password"
        body: JSON.stringify({name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // --- SUCCESS ---
        // Save the JWT token so we can use it for Dashboard requests later
        localStorage.setItem('token', data.token);
        
        // Optional: Save user details if your backend sends them
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }

        // Redirect to Dashboard
        onLoginSuccess();
      } else {
        // --- FAILURE (401/400) ---
        // Show the error message sent by the backend (e.g., "Wrong password")
        
        setError(data.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      // --- NETWORK ERROR (500 or Server Offline) ---
      setError('Cannot connect to server. Ensure your backend is running on port 5000.');
      console.error("Login Error:", err);
    } finally {
      setIsLoading(false); // Hide spinner
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"></div>
      
      <Card className="w-full max-w-md relative z-10 bg-gray-950 border-gray-800">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4">
            <Bot className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
        </div>

        {/* Error Message Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm animate-in fade-in">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleLogin}>

          {/* Name Input */}
          <InputGroup 
            label="Name" 
            type="name" 
            placeholder="Full Name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Email Input */}
          <InputGroup 
            label="Work Email" 
            placeholder="name@company.com" 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          {/* Password Input */}
          <InputGroup 
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button 
            type="submit" 
            className="w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Authenticating...</>
            ) : (
              'Log In to Dashboard'
            )}
          </Button>
          
          <button 
            type="button" 
            onClick={onBack} 
            className="w-full text-center text-xs text-gray-600 mt-4 hover:text-white"
          >
            ← Back to Landing
          </button>
        </form>
      </Card>
    </div>
  );
};

export default AuthPage;