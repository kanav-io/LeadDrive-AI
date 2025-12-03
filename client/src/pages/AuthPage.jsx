import React from 'react';
import { Bot } from 'lucide-react';
import Card from '../components/ui/Card';
import InputGroup from '../components/ui/InputGroup';
import Button from '../components/ui/Button';

const AuthPage = ({ onLoginSuccess, onBack }) => (
  <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"></div>
    <Card className="w-full max-w-md relative z-10 bg-gray-950 border-gray-800">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4">
          <Bot className="text-white w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
      </div>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onLoginSuccess(); }}>
        <InputGroup label="Work Email" placeholder="name@company.com" defaultValue="admin@agentx.ai" />
        <InputGroup label="Password" type="password" placeholder="••••••••" defaultValue="password" />
        <Button type="submit" className="w-full mt-6">Log In to Dashboard</Button>
        <button type="button" onClick={onBack} className="w-full text-center text-xs text-gray-600 mt-4 hover:text-white">← Back to Landing</button>
      </form>
    </Card>
  </div>
);

export default AuthPage;