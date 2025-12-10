import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  ChevronRight, 
  Terminal, 
  Cpu, 
  Globe, 
  Zap, 
  Shield, 
  BarChart3, 
  Code2, 
  Network,
  Phone,
  Mail,
  Search,
  Calendar,
  MessageCircle,
  MessageSquare,
  Quote,
  Star
} from 'lucide-react';

import { apiFetch } from '../utils/api';

/* --- UI Components --- */

const Button = ({ children, variant = 'primary', className = '', onClick, ...props }) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg active:scale-95";
  
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] border border-indigo-500/50",
    secondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-sm",
    outline: "border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/60 hover:bg-indigo-500/10",
    glow: "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/50 border border-white/10"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ children }) => (
  <div className="inline-flex items-center px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-mono mb-6 backdrop-blur-md">
    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse mr-2"></span>
    {children}
  </div>
);

const FeatureCard = ({ icon: Icon, title, desc }) => (
  <div className="group relative p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/30 transition-all duration-300 hover:bg-white/[0.07]">
    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="relative z-10">
      <div className="w-12 h-12 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:border-indigo-500/50 transition-all duration-300">
        <Icon className="w-6 h-6 text-indigo-400" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </div>
  </div>
);

const TestimonialCard = ({ quote, author, role, company }) => (
  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 relative">
    <div className="absolute -top-3 -left-3">
      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
        <Quote className="w-4 h-4 text-white fill-current" />
      </div>
    </div>
    <div className="flex gap-1 mb-4 text-yellow-500">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-current" />
      ))}
    </div>
    <p className="text-gray-300 mb-6 leading-relaxed">"{quote}"</p>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/20 flex items-center justify-center text-sm font-bold text-white">
        {author.charAt(0)}
      </div>
      <div>
        <div className="text-white font-medium text-sm">{author}</div>
        <div className="text-indigo-400 text-xs">{role}, {company}</div>
      </div>
    </div>
  </div>
);

/* --- Sections --- */

const TerminalDemo = () => {
  const [lines, setLines] = useState([
    { type: 'info', text: 'Initializing AgentX Neural Core v4.2...' },
    { type: 'success', text: 'Connected to Global Sales Graph.' },
  ]);

  useEffect(() => {
    const sequence = [
      { type: 'process', text: 'Scanning localized markets for ICP...' },
      { type: 'info', text: 'Found 842 qualified leads in [Finance, SaaS].' },
      { type: 'process', text: 'Synthesizing personalized outreach vectors...' },
      { type: 'success', text: 'Email campaign dispatched: 98% deliverability.' },
      { type: 'warn', text: 'Incoming signal: Interest detected [Lead #294].' },
      { type: 'success', text: 'Autonomous negotiation initiated.' },
      { type: 'success', text: 'Meeting booked: Tomorrow, 2:00 PM EST.' },
      { type: 'info', text: 'Awaiting next directive...' }
    ];

    let index = 0;
    const interval = setInterval(() => {
      // Safety check to prevent out-of-bounds access
      if (index >= sequence.length) {
        index = 0;
        return;
      }
      
      const nextLine = sequence[index];
      if (nextLine) {
        setLines(prev => [...prev.slice(-6), nextLine]);
        index++;
      }
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-lg mx-auto lg:mr-0 rounded-xl overflow-hidden bg-[#0a0a0a] border border-white/10 shadow-2xl shadow-indigo-900/20 font-mono text-xs sm:text-sm">
      <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500/50" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
        <div className="w-3 h-3 rounded-full bg-green-500/50" />
        <span className="ml-2 text-gray-500 text-xs">agent_runtime.exe</span>
      </div>
      <div className="p-4 h-[280px] flex flex-col justify-end gap-2">
        {lines.map((line, i) => {
          if (!line) return null; // Prevent crash if line is undefined
          return (
            <div key={i} className={`flex gap-3 ${i === lines.length - 1 ? 'opacity-100' : 'opacity-60'}`}>
              <span className="text-gray-600">{(new Date()).toLocaleTimeString()}</span>
              <span className={`
                ${line.type === 'success' ? 'text-green-400' : ''}
                ${line.type === 'process' ? 'text-blue-400' : ''}
                ${line.type === 'warn' ? 'text-amber-400' : ''}
                ${line.type === 'info' ? 'text-gray-300' : ''}
              `}>
                {line.type === 'process' && <span className="animate-pulse mr-1">&gt;&gt;</span>}
                {line.text}
              </span>
            </div>
          );
        })}
        <div className="w-2 h-4 bg-indigo-500 animate-pulse mt-1" />
      </div>
    </div>
  );
};

const Navbar = ({ onLogin, onSignup }) => (
  <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-xl supports-[backdrop-filter]:bg-black/60">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-600 blur opacity-40 animate-pulse"></div>
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center border border-white/10">
            <Bot className="text-white w-6 h-6" />
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-gray-400">
            AgentX
          </span>
          <span className="text-[10px] text-indigo-400 font-mono tracking-wider uppercase">Neural Systems</span>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden md:block">
          Pricing
        </a>
        <button onClick={onLogin} className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden sm:block">
          Login
        </button>
        <Button onClick={onSignup} variant="primary" className="py-2 px-5 text-sm">
          Deploy Agent
        </Button>
      </div>
    </div>
  </nav>
);

const Hero = ({ onSignup }) => (
  <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden border-b border-white/5">
    {/* Background Grid FX */}
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
    <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-black via-black/90 to-transparent z-0"></div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div className="text-left">
          <Badge>V4.2 STABLE RELEASE</Badge>
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
            Autonomous <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x bg-[length:200%_auto]">
              Revenue Architecture
            </span>
          </h1>
          <p className="text-lg text-gray-400 mb-8 max-w-xl leading-relaxed">
            Forget traditional SDRs. Deploy a swarm of neural agents that parse semantic data, navigate complex gatekeepers, and orchestrate deals with <span className="text-white font-medium">zero human latency</span>.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Changed button text to be simpler */}
            <Button onClick={onSignup} variant="glow" className="w-full sm:w-auto text-lg px-8 py-4">
              Get Started <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
            <div className="flex items-center gap-4 text-sm text-gray-500 font-mono mt-4 sm:mt-0 px-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                System Online
              </div>
              <div>|</div>
              <div>99.9% Uptime</div>
            </div>
          </div>
        </div>
        
        <div className="relative">
          {/* Decorative Glows behind terminal */}
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] -z-10 animate-pulse"></div>
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-purple-600/20 rounded-full blur-[80px] -z-10"></div>
          
          <TerminalDemo />
          
          {/* Floating 'Tech' cards */}
          <div className="absolute -bottom-6 -left-6 bg-[#0F0F0F] border border-white/10 p-4 rounded-xl shadow-xl flex items-center gap-3 animate-bounce [animation-duration:4s]">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Cpu className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">Processing</div>
              <div className="text-white font-mono font-bold">450k Ops/s</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const StatsSection = () => (
  <div className="border-b border-white/5 bg-black/40 backdrop-blur-sm relative overflow-hidden">
    <div className="absolute inset-0 bg-indigo-600/5 skew-y-12 transform origin-top-right"></div>
    <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
        {[
          { label: "Pipeline Generated", value: "$42M+" },
          { label: "Agents Deployed", value: "8,500+" },
          { label: "Time Saved", value: "1.2M hrs" },
          { label: "Conversion Rate", value: "3.4x" }
        ].map((stat, i) => (
          <div key={i} className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-white mb-1 font-mono tracking-tighter">{stat.value}</div>
            <div className="text-sm text-indigo-400/80 uppercase tracking-widest font-semibold">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const FeaturesGrid = () => (
  <section className="py-24 relative bg-black">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-20">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Complete Sales Autonomy</h2>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          We don't just "assist" your team. AgentX takes over the entire workload of managing leads across every major communication platform.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <div className="h-full p-8 rounded-3xl bg-gradient-to-br from-gray-900 to-black border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-6">
                  <MessageCircle className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Multi-Platform Engagement</h3>
                <p className="text-gray-400 max-w-md">
                  Your customers are everywhere, so we are too. AgentX manages conversations and leads seamlessly across <strong>Email, WhatsApp, Telegram, SMS, and AI Voice Calling</strong>. We ensure no lead is left behind, regardless of their preferred channel.
                </p>
              </div>
              <div className="mt-8 p-4 bg-black/50 rounded-xl border border-white/5 font-mono text-xs text-gray-500">
                <div className="flex gap-2 mb-2">
                  <span className="text-indigo-400">STATUS:</span>
                  <span>Active across 5 channels.</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-green-400">RESULT:</span>
                  <span>Engaged lead on WhatsApp. Scheduled call via SMS.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <FeatureCard 
          icon={Phone}
          title="AI Voice Calling"
          desc="Our AI agents place outbound calls to qualify leads. They sound human, handle objections, and book meetings directly into your calendar."
        />
        <FeatureCard 
          icon={MessageSquare}
          title="WhatsApp & Telegram"
          desc="Automate your instant messaging. We handle inquiries and follow-ups on WhatsApp and Telegram to keep your leads warm and responsive."
        />
        <FeatureCard 
          icon={Mail}
          title="Email & SMS Management"
          desc="From cold outreach to deal closing, we manage your inbox and SMS threads, ensuring timely responses 24/7 without you lifting a finger."
        />
        <FeatureCard 
          icon={Calendar}
          title="Automated Scheduling"
          desc="Once a lead is qualified on any platform, we automatically negotiate a time and book the demo straight to your calendar."
        />
      </div>
    </div>
  </section>
);

const TestimonialsSection = () => (
  <section className="py-24 relative bg-black border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Trusted by High-Growth Teams</h2>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          See how leading companies are using AgentX to scale their outbound operations.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        <TestimonialCard 
          quote="The AI voice agent is so realistic that prospects often don't realize they're talking to a machine until the booking confirmation lands."
          author="Sarah Jenkins"
          role="VP of Sales"
          company="TechFlow Solutions"
        />
        <TestimonialCard 
          quote="We switched from a team of 10 SDRs to one AgentX instance. Our booked meetings increased by 40% in the first month."
          author="Michael Chang"
          role="Founder"
          company="DataPulse Inc."
        />
        <TestimonialCard 
          quote="Managing WhatsApp and Email leads in one place has been a game changer. No more context switching or lost conversations."
          author="Elena Rodriguez"
          role="Head of Growth"
          company="ScaleUp Marketing"
        />
      </div>
    </div>
  </section>
);

const CtaSection = ({ onSignup }) => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-indigo-900/10"></div>
    <div className="absolute -top-24 -right-24 w-[500px] h-[500px] bg-indigo-600/30 rounded-full blur-[120px]"></div>
    <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]"></div>

    <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
      <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">
        Ready to <span className="text-indigo-400">automate</span> your growth?
      </h2>
      <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
        Join the engineering teams at Fortune 500 companies who are replacing manual SDR work with AgentX infrastructure.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <Button onClick={onSignup} variant="primary" className="text-lg px-10 py-4 w-full sm:w-auto">
          Start Deployment
        </Button>
        <Button onClick={() => {}} variant="secondary" className="text-lg px-10 py-4 w-full sm:w-auto">
          Read Documentation
        </Button>
      </div>
      <p className="mt-6 text-sm text-gray-500">No credit card required for sandbox environment.</p>
    </div>
  </section>
);

const Footer = () => (
  <footer className="border-t border-white/10 bg-black text-gray-400 py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
      
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Bot className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold text-white">AgentX</span>
      </div>
      
      <p className="text-sm max-w-md mb-8 text-gray-500">
        AI-First Sales Infrastructure for the modern enterprise. Automate the entire funnel from lead to close across Email, SMS, WhatsApp, and Voice.
      </p>

      <div className="w-full border-t border-white/5 pt-8">
        <p className="text-xs text-gray-600">© 2024 AgentX Inc. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// Main Layout Component
const LandingPage = ({ onLogin, onSignup }) => (
  <div className="min-h-screen bg-black selection:bg-indigo-500/30 text-white font-sans">
    <Navbar onLogin={onLogin} onSignup={onSignup} />
    <Hero onSignup={onSignup} />
    <StatsSection />
    <FeaturesGrid />
    <TestimonialsSection />
    <CtaSection onSignup={onSignup} />
    <Footer />
  </div>
);

export default LandingPage;