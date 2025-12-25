import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  MessageCircle,
  ShoppingBag,
  Zap,
  UploadCloud,
  UserPlus,
  Phone,
  Mail,
  Smartphone,
  Sparkles,
  Calculator,
  Check,
  X,
  Instagram,
  Send,
  Briefcase,
  Layers,
  ArrowRight,
  Users,
  CreditCard
} from 'lucide-react';

/* --- ANALYTICS HELPER --- */
const trackEvent = (action, params) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, params);
  }
};

/* --- UI PRIMITIVES --- */

const Button = ({ children, variant = 'primary', className = '', onClick, ...props }) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-300 rounded-xl active:scale-95 px-8 py-4 text-base";

  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 border border-indigo-400/20",
    secondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-sm",
    outline: "border border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/10",
    white: "bg-white text-indigo-900 hover:bg-gray-100 shadow-xl"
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

const SectionHeading = ({ badge, title, subtitle, align = 'center' }) => (
  <div className={`mb-16 ${align === 'center' ? 'text-center' : 'text-left'} max-w-4xl mx-auto`}>
    {badge && (
      <div className={`inline-flex items-center px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-6 ${align === 'center' ? 'mx-auto' : ''}`}>
        {badge}
      </div>
    )}
    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
      {title}
    </h2>
    <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
      {subtitle}
    </p>
  </div>
);

/* --- SECTIONS --- */

const Navbar = ({ onLogin, onSignup }) => (
  <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050508]/90 backdrop-blur-xl">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Logo with Unique ID for Navbar */}
        <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="20" fill="#0F111A" />
          <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dev-nav)" />
          <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />
          <defs>
            <linearGradient id="grad-dev-nav" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366f1" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-2xl font-bold text-white tracking-tight">
          Kwalify<span className="text-indigo-400">.AI</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        <a href="#pricing" className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden md:block">
          Pricing
        </a>
        <button onClick={onLogin} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
          Login
        </button>
        <Button onClick={onSignup} variant="primary" className="py-2.5 px-6 text-sm rounded-lg hidden sm:inline-flex">
          Get Credits
        </Button>
      </div>
    </div>
  </nav>
);

const Hero = ({ onSignup }) => {
  const scrollToCalculator = () => {
    trackEvent('view_item', { item_name: 'ROI Calculator' });
    const element = document.getElementById('calculator');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative pt-40 pb-32 lg:pt-52 lg:pb-40 overflow-hidden bg-[#050508]">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Accepting New Indian Businesses
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-white mb-8 leading-[1.15]">
            Turn your customer list into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-400">
              Active Revenue.
            </span>
          </h1>

          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Deploy a <strong>Digital Sales Workforce</strong> that works 24/7 on WhatsApp, SMS & Email.
            <br />
            <strong>Pay ₹6 per lead.</strong> No monthly salaries. No holidays.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Button onClick={onSignup} variant="primary" className="w-full sm:w-auto h-14 text-lg">
              Start Free Trial
            </Button>
            <Button onClick={scrollToCalculator} variant="secondary" className="w-full sm:w-auto h-14 text-lg">
              <Calculator className="w-5 h-5 mr-2 text-indigo-400" /> Calculate Savings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChannelMatrix = () => (
  <section id="channels" className="py-24 bg-[#08090F] border-y border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Omnichannel Reach"
        title="We Meet Your Customers Where They Are"
        subtitle="Don't rely on just email. Kwalify orchestrates natural conversations across the apps your customers actually use."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <div className="p-6 rounded-2xl bg-[#0F111A] border border-green-500/20 hover:border-green-500/50 transition-all hover:-translate-y-1 relative group">
          <div className="absolute inset-0 bg-green-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4">
            <MessageCircle className="w-6 h-6 text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">WhatsApp</h3>
          <p className="text-sm text-gray-400">Automate replies & qualify leads via the world's #1 app.</p>
        </div>

        {[
          { icon: Instagram, name: "Instagram", desc: "DM Automation & Story Replies", color: "text-pink-500", bg: "bg-pink-500/10" },
          { icon: Send, name: "Telegram", desc: "Instant Messaging Outreach", color: "text-blue-400", bg: "bg-blue-400/10" },
          { icon: Smartphone, name: "SMS", desc: "High Open-Rate Texts", color: "text-indigo-400", bg: "bg-indigo-400/10" },
          { icon: Mail, name: "Email", desc: "Cold Outreach & Follow-ups", color: "text-gray-400", bg: "bg-white/5" },
        ].map((channel, i) => (
          <div 
            key={i} 
            onClick={() => trackEvent('view_channel', { channel_name: channel.name })}
            className="p-6 rounded-2xl bg-[#0F111A] border border-white/5 hover:border-white/20 transition-all hover:-translate-y-1 cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl ${channel.bg} flex items-center justify-center mb-4`}>
              <channel.icon className={`w-6 h-6 ${channel.color}`} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{channel.name}</h3>
            <p className="text-sm text-gray-400">{channel.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const HumanLikeAISection = () => (
  <section className="py-24 bg-[#050508]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-indigo-400 font-bold tracking-wider uppercase text-sm mb-4">
            <Sparkles size={16} /> Human-Level Assistant
          </div>
          <h2 className="text-4xl font-bold text-white mb-6">Forget Robotic Scripts. <br /> We Chat Like Humans.</h2>
          <p className="text-lg text-gray-400 mb-8 leading-relaxed">
            Standard chatbots send hardcoded, stagnant messages that customers ignore.
            <br /><br />
            Kwalify AI understands context, slang, and intent. It negotiates, handles objections about pricing or features, and closes the sale without you lifting a finger.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500" size={20} />
              <span>Handles "Price is too high" objections.</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500" size={20} />
              <span>Learns specific product details instantly.</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500" size={20} />
              <span>Detects buying signals and sends checkout links.</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-blue-500/20 blur-3xl -z-10"></div>

          <div className="p-6 rounded-3xl bg-[#0F111A] border border-white/10 shadow-2xl">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">K</div>
              <div>
                <div className="text-white font-bold">Kwalify Digital Associate</div>
                <div className="text-xs text-green-400 flex items-center gap-1">● Active on WhatsApp</div>
              </div>
            </div>

            <div className="space-y-4 font-sans text-sm">
              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%]">
                  Hi Alex! 👋 Noticed you left the <strong>"Pro Marketing Suite"</strong> in your cart. Was there anything you were unsure about?
                </div>
              </div>

              <div className="flex gap-3 flex-row-reverse">
                <div className="bg-green-600 p-3 rounded-2xl rounded-tr-none text-white max-w-[85%]">
                  Yeah, I'm interested but I'm worried it won't integrate with our old CRM.
                </div>
              </div>

              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%]">
                  Valid concern! actually, the Pro Suite has a <span className="text-indigo-400">Universal API Bridge</span> specifically for legacy CRMs. It takes about 5 mins to setup.
                  <br /><br />
                  If you complete the order today, I can apply a 10% discount. Want me to send the link?
                </div>
              </div>

              <div className="flex gap-3 flex-row-reverse">
                <div className="bg-green-600 p-3 rounded-2xl rounded-tr-none text-white max-w-[85%]">
                  Oh, didn't know that. Yes please send it!
                </div>
              </div>

              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%] border border-green-500/30">
                  Great! Here is your discounted link: <span className="text-blue-400 underline cursor-pointer">checkout.kwalify.com/discount</span>.
                  <br />
                  Welcome aboard! 🚀
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2 text-xs font-bold text-green-400">
                <CheckCircle2 size={12} /> CUSTOMER CONVERTED
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

const DetailedFlow = () => {
  const steps = [
    {
      icon: UserPlus,
      title: "1. Create Account",
      desc: "Sign up and configure your brand voice (SDR) settings.",
      detail: "Secure Workspace"
    },
    {
      icon: Layers,
      title: "2. Load Credits",
      desc: "Top up your wallet. 1 Credit = 1 Lead processed.",
      detail: "₹6 / Credit"
    },
    {
      icon: Briefcase,
      title: "3. Connect Channels",
      desc: "Link your WhatsApp, SMS, or Telegram. You own your data.",
      detail: "Multi-Channel"
    },
    {
      icon: UploadCloud,
      title: "4. Upload Leads",
      desc: "Upload CSV/Excel list. We automatically start the outreach.",
      detail: "Bulk Processing"
    },
    {
      icon: Zap,
      title: "5. Get Revenue",
      desc: "AI qualifies interest and hands over hot leads to you.",
      detail: "1 Year Validity"
    }
  ];

  return (
    <section id="process" className="py-32 bg-[#050508] relative border-t border-white/5">
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <SectionHeading
          badge="The Workflow"
          title="From List to Revenue"
          subtitle="Simple onboarding. Powerful results."
        />

        <div className="relative">
          <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-indigo-500/50 via-indigo-500/20 to-transparent hidden md:block"></div>

          <div className="space-y-12">
            {steps.map((step, i) => (
              <div key={i} className="relative flex flex-col md:flex-row gap-8 group">
                <div className="flex-shrink-0 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-[#0F111A] border border-white/10 group-hover:border-indigo-500/50 flex items-center justify-center shadow-2xl transition-all duration-300">
                    <step.icon className="w-8 h-8 text-indigo-400" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white border border-[#050508]">
                      {i + 1}
                    </div>
                  </div>
                </div>

                <div className="flex-1 pt-2">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">{step.title}</h3>
                  <p className="text-gray-400 mb-2 leading-relaxed">{step.desc}</p>
                  <div className="text-xs text-indigo-400 font-bold uppercase tracking-wider">
                    {step.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const HumanVsAiSection = () => (
  <section className="py-24 bg-[#08090F] border-y border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Reality Check"
        title="Why hire humans for robotic work?"
        subtitle="A typical Indian telecaller costs ₹18,000+ per month and makes 60 calls a day. Kwalify AI costs a fraction of that and scales instantly."
      />

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Human Card */}
        <div className="p-8 rounded-3xl bg-[#0F111A] border border-red-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <UserPlus size={100} className="text-red-500" />
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-500"><X size={18} /></span>
              Human Telecaller
            </h3>
            <p className="text-gray-400 mb-8">Expensive, low volume, and high churn.</p>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Monthly Salary</span>
                <span className="text-red-400 font-bold">₹18,000 - ₹25,000</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Monthly Capacity</span>
                <span className="text-white font-medium">~1,500 Leads</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Response Time</span>
                <span className="text-white font-medium">2 - 24 Hours</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Availability</span>
                <span className="text-white font-medium">10 AM - 6 PM (Mon-Sat)</span>
              </div>
              <div className="pt-4">
                <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Effective Cost Per Lead</div>
                <div className="text-3xl font-bold text-red-500">₹15.00+</div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Card */}
        <div className="p-8 rounded-3xl bg-[#0F111A] border border-green-500/20 relative overflow-hidden shadow-2xl shadow-green-900/10">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Briefcase size={100} className="text-green-500" />
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500"><Check size={18} /></span>
              Kwalify Agent
            </h3>
            <p className="text-gray-400 mb-8">Instant, infinite scale, and pay-as-you-go.</p>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-green-400">Cost</span>
                <span className="text-green-400 font-bold">₹6 / lead</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Monthly Capacity</span>
                <span className="text-white font-medium">Unlimited</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Response Time</span>
                <span className="text-white font-medium">Instant</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/5">
                <span className="text-gray-400">Availability</span>
                <span className="text-white font-medium">24/7/365</span>
              </div>
              <div className="pt-4">
                <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Service Cost Per Lead</div>
                <div className="text-3xl font-bold text-green-500">₹6.00</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const RoiCalculator = () => {
  const [leads, setLeads] = useState(3000);
  const [humanSalary, setHumanSalary] = useState(18000);

  const humanCapacity = 1500; // Leads per month per person
  const aiCostPerLead = 6;

  const humansNeeded = Math.ceil(leads / humanCapacity);
  const totalHumanCost = humansNeeded * humanSalary;
  const totalAiCost = leads * aiCostPerLead;
  const savings = totalHumanCost - totalAiCost;
  const percentageSaved = Math.round((savings / totalHumanCost) * 100);

  // Circular Progress Calculation
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  // If savings is negative, we want full circle or empty, handle edge case:
  const progressOffset = savings > 0 
    ? circumference - (percentageSaved / 100) * circumference
    : circumference;

  return (
    <section id="calculator" className="py-24 bg-[#050508]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Calculate Your Savings"
          subtitle="See exactly how much you save by switching to Pre-paid AI Credits."
        />

        <div className="bg-[#0F111A] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row">
          
          {/* Controls Section */}
          <div className="p-8 md:p-12 md:w-1/2 space-y-10 border-b md:border-b-0 md:border-r border-white/5">
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="text-gray-300 font-medium flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" /> Leads / Month
                </label>
                <div className="text-2xl font-bold text-white bg-white/5 px-4 py-1 rounded-lg border border-white/10">
                  {leads.toLocaleString()}
                </div>
              </div>
              <input
                type="range"
                min="500"
                max="20000"
                step="500"
                value={leads}
                onChange={(e) => setLeads(Number(e.target.value))}
                className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <p className="text-xs text-gray-500 mt-2">Scale from 500 to 20,000 monthly leads</p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="text-gray-300 font-medium flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-red-400" /> Avg Telecaller Salary
                </label>
                <div className="text-2xl font-bold text-white bg-white/5 px-4 py-1 rounded-lg border border-white/10">
                  ₹{(humanSalary/1000)}k
                </div>
              </div>
              <input
                type="range"
                min="10000"
                max="30000"
                step="1000"
                value={humanSalary}
                onChange={(e) => setHumanSalary(Number(e.target.value))}
                className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
              <p className="text-xs text-gray-500 mt-2">Adjust based on your city (₹10k - ₹30k)</p>
            </div>
            
            <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                    <span>Humans Needed:</span>
                    <span className="text-red-400 font-bold">{humansNeeded} Staff Members</span>
                </div>
                <div className="flex justify-between text-sm text-gray-400">
                    <span>Human Cost/Lead:</span>
                    <span className="text-red-400 font-bold">₹{Math.round(totalHumanCost/leads)}</span>
                </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="p-8 md:p-12 md:w-1/2 bg-[#08090F] flex flex-col items-center justify-center relative">
             
             {/* Circular Progress */}
             <div className="relative w-48 h-48 mb-8">
                {/* Background Circle */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="80" stroke="#1f2937" strokeWidth="12" fill="transparent" />
                    <circle 
                        cx="96" cy="96" r="80" 
                        stroke="#22c55e" 
                        strokeWidth="12" 
                        fill="transparent" 
                        strokeDasharray={circumference}
                        strokeDashoffset={progressOffset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-white">{percentageSaved}%</span>
                    <span className="text-xs text-green-400 uppercase tracking-widest font-bold">Savings</span>
                </div>
             </div>

             <div className="text-center w-full space-y-4">
                 <div className="flex justify-between items-center w-full px-8 py-3 bg-white/5 rounded-xl border border-white/5">
                     <span className="text-gray-400 text-sm">Human Cost</span>
                     <span className="text-red-400 font-bold text-lg line-through">₹{totalHumanCost.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center w-full px-8 py-4 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
                     <span className="text-white font-medium text-sm">Kwalify AI Cost</span>
                     <span className="text-white font-bold text-2xl">₹{totalAiCost.toLocaleString()}</span>
                 </div>
                 <div className="mt-2 text-green-400 font-bold text-lg">
                    You save ₹{savings.toLocaleString()} / month
                 </div>
             </div>

          </div>
        </div>
      </div>
    </section>
  );
};

const PricingSection = ({ onSignup }) => {
  const [selectedPlan, setSelectedPlan] = useState(1);
  // State for the Flexible Slider
  const [flexiLeads, setFlexiLeads] = useState(100);

  const plans = [
    {
      type: "flexi", // Special type for the slider card
      name: "Test Drive",
      price: `₹${(flexiLeads * 8).toLocaleString()}`, // Dynamic Price @ ₹8/lead
      costPerLead: "₹8.00 / lead",
      desc: "Perfect for testing the waters. See the magic first.",
      features: [
        "Instant Access",
        "Includes AI Processing",
        "WhatsApp & SMS Support",
        "No Commitment",
        "Email Support"
      ],
      cta: "Start Test Drive",
      popular: false,
      action: onSignup
    },
    {
      type: "fixed",
      name: "Business Pack",
      credits: "1,000 Leads",
      price: "₹5,999",
      costPerLead: "₹6.00 / lead",
      desc: "Standard pack for small businesses. 1 Year Validity.",
      features: [
        "1,000 Lead Credits",
        "Includes AI Processing",
        "Priority Queue",
        "Campaign Manager",
        "Standard Support"
      ],
      cta: "Buy Credits",
      popular: true, // This is the one we want them to eventually buy
      action: onSignup
    },
    {
      type: "fixed",
      name: "Growth Pack",
      credits: "5,000 Leads",
      price: "₹24,999",
      costPerLead: "₹5.00 / lead",
      desc: "Best value for scaling up. 1 Year Validity.",
      features: [
        "5,000 Lead Credits",
        "Volume Discount Applied",
        "Dedicated Account Mgr",
        "White Label Options",
        "SLA Guarantees"
      ],
      cta: "Buy Credits",
      popular: false,
      action: onSignup
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-[#050508] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Flexible Wallet"
          title="Start Small, Scale Big."
          subtitle="Don't trust us yet? Start with a small 'Test Drive' pack. Top up more when you see results."
        />

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <div
              key={i}
              onClick={() => setSelectedPlan(i)}
              className={`relative p-8 rounded-3xl border flex flex-col cursor-pointer transition-all duration-300 transform 
                ${selectedPlan === i
                  ? 'bg-[#0F111A] border-indigo-500/50 shadow-2xl shadow-indigo-900/20 scale-105 z-10'
                  : 'bg-[#08090F] border-white/5 opacity-80 hover:opacity-100 hover:scale-105'
                }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-lg shadow-indigo-500/40">
                  Most Popular
                </div>
              )}

              <div className="mb-8">
                <h3 className={`text-xl font-bold mb-1 ${selectedPlan === i ? 'text-white' : 'text-gray-300'}`}>{plan.name}</h3>
                
                {/* Logic for the Flexible Card */}
                {plan.type === 'flexi' ? (
                  <div className="mb-4">
                     <div className="text-sm text-indigo-400 font-bold mb-2">{flexiLeads} Leads</div>
                     <input 
                       type="range" 
                       min="100" 
                       max="500" 
                       step="100" 
                       value={flexiLeads}
                       onChange={(e) => setFlexiLeads(Number(e.target.value))}
                       className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                       onClick={(e) => e.stopPropagation()} // Prevent card click when sliding
                     />
                     <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                        <span>100</span>
                        <span>500</span>
                     </div>
                  </div>
                ) : (
                  <div className="text-sm text-indigo-400 font-bold mb-4">{plan.credits}</div>
                )}

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white tracking-tight">{plan.price}</span>
                </div>
                <div className="inline-block bg-white/5 px-2 py-1 rounded text-xs text-gray-400 mt-2">
                  Rate: {plan.costPerLead}
                </div>
                <p className="text-gray-400 text-sm mt-4 leading-relaxed">{plan.desc}</p>
              </div>

              <div className="flex-1 space-y-4 mb-8">
                {plan.features.map((feat, j) => (
                  <div key={j} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${selectedPlan === i ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/10 text-gray-400'}`}>
                      <Check size={12} />
                    </div>
                    <span className="text-sm text-gray-300">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <Button
                  variant={selectedPlan === i ? 'primary' : 'secondary'}
                  className="w-full mb-3"
                  onClick={plan.action}
                >
                  {plan.cta}
                </Button>
                <div className="text-[10px] text-center text-gray-500">
                  * Plus applicable taxes
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FaqItem = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/10 last:border-0">
      <button
        className="w-full py-6 flex items-center justify-between text-left focus:outline-none group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-lg font-medium text-white group-hover:text-indigo-400 transition-colors">{q}</span>
        {isOpen ? <Minus className="text-indigo-400" /> : <Plus className="text-gray-500" />}
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
        <p className="text-gray-400 leading-relaxed">{a}</p>
      </div>
    </div>
  );
};

const FAQ = () => (
  <section className="py-24 bg-[#08090F] border-t border-white/5">
    <div className="max-w-3xl mx-auto px-4">
      <SectionHeading title="Frequently Asked Questions" />

      <div className="space-y-2">
        <FaqItem
          q="Do I have to pay Meta fees separately?"
          a="Yes. Our fee (₹6/lead) covers the AI intelligence and platform. You will connect your own credit card to Meta for WhatsApp messaging fees (approx ₹0.80/conversation). This is the cheapest way to operate at scale."
        />
        <FaqItem
          q="Do the credits expire?"
          a="No. Your purchased lead credits have 1 Year validity. You can use them anytime within 12 months."
        />
        <FaqItem
          q="What if a lead number is invalid?"
          a="We verify numbers before processing. If a number is invalid/doesn't exist on WhatsApp, we do NOT deduct a credit. You only pay for attempted contacts."
        />
        <FaqItem
          q="How do I upload my customer data?"
          a="It's simple. You can upload a CSV or Excel file directly to your dashboard. We map the fields automatically."
        />
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-[#020203] text-gray-400 py-16 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

      <div className="flex items-center justify-center gap-2 mb-6">
        {/* Logo with Unique ID for Footer */}
        <svg className="w-9 h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="20" fill="#0F111A" />
          <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-dev-footer)" />
          <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />
          <defs>
            <linearGradient id="grad-dev-footer" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366f1" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-2xl font-bold text-white">Kwalify.AI</span>
      </div>

      <p className="text-gray-500 max-w-md mx-auto leading-relaxed mb-8">
        The intelligent conversion layer for high-volume businesses.
        We turn stagnant databases into active conversations and revenue.
      </p>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-12">
        <a href="mailto:contact@kwalify.ai" className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors">
          <Mail size={18} className="text-indigo-400" />
          <span>kwalify.ai@gmail.com</span>
        </a>
        <a href="tel:+919999999999" className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors">
          <Phone size={18} className="text-indigo-400" />
          <span>+91 99999 99999</span>
        </a>
      </div>

      <div className="pt-8 border-t border-white/5 text-xs text-gray-600">
        © 2025 Kwalify Inc. All rights reserved.
      </div>
    </div>
  </footer>
);

// Main Layout Component
const LandingPage = ({ onLogin, onSignup }) => (
  <div className="min-h-screen bg-[#050508] text-white font-sans selection:bg-indigo-500/30">
    <Navbar onLogin={onLogin} onSignup={onSignup} />
    <Hero onSignup={onSignup} />
    <ChannelMatrix />
    <HumanLikeAISection />
    <DetailedFlow />
    <HumanVsAiSection />
    <RoiCalculator />
    <PricingSection onSignup={onSignup} />
    <FAQ />
    <Footer />
  </div>
);

export default LandingPage;
