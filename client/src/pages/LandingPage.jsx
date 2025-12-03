import React from 'react';
import { Bot, ChevronRight } from 'lucide-react';
import Button from '../components/ui/Button';

// Navbar Component (Internal to Landing)
const Navbar = ({ onLogin }) => (
  <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/80 backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Bot className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          AgentX
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button onClick={onLogin} className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
          Log In
        </button>
        <Button onClick={onLogin} variant="primary" className="!py-2 !px-4 text-sm">
          Start Free Trial
        </Button>
      </div>
    </div>
  </nav>
);

// Hero Component
const Hero = ({ onSignup }) => (
  <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] -z-10" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-8">
        Deploy Autonomous <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
          Sales Agents
        </span>
      </h1>
      <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
        Stop hiring SDRs. Our AI agents browse the web, find leads, and close deals over phone and email 24/7.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button onClick={onSignup} className="w-full sm:w-auto text-lg px-8">
          Deploy Your First Agent <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  </div>
);

const LandingPage = ({ onLogin }) => (
  <div className="min-h-screen bg-black selection:bg-indigo-500/30">
    <Navbar onLogin={onLogin} />
    <Hero onSignup={onLogin} />
    <footer className="border-t border-white/10 py-12 text-center text-gray-600 text-sm">
      <p>© 2024 AgentX Inc. AI-First Sales Architecture.</p>
    </footer>
  </div>
);

export default LandingPage;