import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  MessageCircle,
  Zap,
  UploadCloud,
  UserPlus,
  Phone,
  Mail,
  Smartphone,
  Sparkles,
  Check,
  X,
  Instagram,
  Send,
  Briefcase,
  Layers,
  Users,
  ShieldCheck,
  Infinity,
  Lock,
  Server
} from 'lucide-react';

/* --- UI PRIMITIVES --- */

const Button = ({ children, variant = 'primary', className = '', onClick, ...props }) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-300 rounded-xl active:scale-95 px-6 py-3 md:px-8 md:py-4 text-sm md:text-base";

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
  <div className={`mb-10 md:mb-16 ${align === 'center' ? 'text-center' : 'text-left'} max-w-4xl mx-auto px-2`}>
    {badge && (
      <div className={`inline-flex items-center px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[10px] md:text-xs font-bold uppercase tracking-wider mb-4 md:mb-6 ${align === 'center' ? 'mx-auto' : ''}`}>
        {badge}
      </div>
    )}
    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 md:mb-6 leading-tight">
      {title}
    </h2>
    <p className="text-base md:text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
      {subtitle}
    </p>
  </div>
);

/* --- SECTIONS --- */

const Navbar = ({ onLogin, onSignup }) => (
  <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050508]/90 backdrop-blur-xl">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-24 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Logo */}
        <svg className="w-7 h-7 md:w-9 md:h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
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
        <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
          Kwalify<span className="text-indigo-400">.AI</span>
        </span>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <a href="#pricing" className="text-xs md:text-sm font-medium text-gray-400 hover:text-white transition-colors hidden md:block">
          Pricing
        </a>
        <button onClick={onLogin} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
          Login
        </button>
        <Button onClick={onSignup} variant="primary" className="py-2 px-4 md:py-2.5 md:px-6 text-xs md:text-sm rounded-lg hidden sm:inline-flex">
          Sign Up
        </Button>
      </div>
    </div>
  </nav>
);

const Hero = ({ onSignup }) => {
  const scrollToBilling = () => {
    const element = document.getElementById('smart-billing');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative pt-32 pb-20 lg:pt-52 lg:pb-40 overflow-hidden bg-[#050508]">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-indigo-900/20 rounded-full blur-[80px] md:blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[250px] md:w-[500px] h-[250px] md:h-[500px] bg-blue-900/10 rounded-full blur-[60px] md:blur-[100px]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto">

          <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-xs md:text-sm font-medium mb-6 md:mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Works with Instagram, WhatsApp & Telegram
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-white mb-6 md:mb-8 leading-[1.15]">
            Your 24/7 Social Media <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-400">
              Sales Assistant
            </span>
          </h1>

          <p className="text-base md:text-xl text-gray-400 mb-8 md:mb-12 max-w-2xl mx-auto leading-relaxed px-2">
            Stop hiring humans to reply to "Hi" and "Price?" <br className="hidden md:block" />
            Kwalify AI handles your DMs, Comments, and Leads instantly
            <br />
            <strong className="text-white block mt-2">We filter the noise for FREE | You only pay for real leads</strong>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-5">
            <Button onClick={onSignup} variant="primary" className="w-full sm:w-auto h-12 md:h-14 text-base">
              Get Started
            </Button>
            <Button onClick={scrollToBilling} variant="secondary" className="w-full sm:w-auto h-12 md:h-14 text-base">
              <ShieldCheck className="w-5 h-5 mr-2 text-indigo-400" /> See How We Filter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChannelMatrix = () => (
  <section id="channels" className="py-12 md:py-24 bg-[#08090F] border-y border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionHeading
        badge="Multi-Platform Support"
        title="Connect Where Your Customers Are" 
        subtitle="Don't rely on just email. Kwalify orchestrates natural conversations across the apps your customers actually use"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
        <div className="p-5 md:p-6 rounded-2xl bg-[#0F111A] border border-green-500/20 hover:border-green-500/50 transition-all hover:-translate-y-1 relative group">
          <div className="absolute inset-0 bg-green-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4">
            <MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
          </div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">WhatsApp</h3>
          <p className="text-xs md:text-sm text-gray-400">Automate replies & qualify leads via the world's #1 app</p>
        </div>

        {[
          { icon: Instagram, name: "Instagram", desc: "DM Automation & Story Replies", color: "text-pink-500", bg: "bg-pink-500/10" },
          { icon: Send, name: "Telegram", desc: "Instant Messaging Outreach", color: "text-blue-400", bg: "bg-blue-400/10" },
          { icon: Smartphone, name: "SMS", desc: "High Open-Rate Texts", color: "text-indigo-400", bg: "bg-indigo-400/10" },
          { icon: Mail, name: "Email", desc: "Cold Outreach & Follow-ups", color: "text-gray-400", bg: "bg-white/5" },
        ].map((channel, i) => (
          <div key={i} className="p-5 md:p-6 rounded-2xl bg-[#0F111A] border border-white/5 hover:border-white/20 transition-all hover:-translate-y-1">
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl ${channel.bg} flex items-center justify-center mb-4`}>
              <channel.icon className={`w-5 h-5 md:w-6 md:h-6 ${channel.color}`} />
            </div>
            <h3 className="text-lg md:text-xl font-bold text-white mb-2">{channel.name}</h3>
            <p className="text-xs md:text-sm text-gray-400">{channel.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const HumanLikeAISection = () => (
  <section className="py-16 md:py-24 bg-[#050508]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-indigo-400 font-bold tracking-wider uppercase text-xs md:text-sm mb-4">
            <Sparkles size={16} /> Human-Level Assistant
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Forget Robotic Scripts <br /> We Chat Like Humans</h2>
          <p className="text-base md:text-lg text-gray-400 mb-8 leading-relaxed">
            Standard chatbots send hardcoded messages that customers ignore
            <br /><br />
            Kwalify AI chats just like you would. It understands slang, helps with sizing or details, and closes the sale naturally
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500 flex-shrink-0" size={20} />
              <span>Handles "Is this available?" & sizing questions</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500 flex-shrink-0" size={20} />
              <span>Knows your stock and prices instantly</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <CheckCircle2 className="text-green-500 flex-shrink-0" size={20} />
              <span>Detects buying signals and sends payment links</span>
            </div>
          </div>
        </div>

        <div className="relative mt-8 lg:mt-0">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-blue-500/20 blur-3xl -z-10"></div>

          <div className="p-4 md:p-6 rounded-3xl bg-[#0F111A] border border-white/10 shadow-2xl">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">K</div>
              <div>
                <div className="text-white font-bold">Kwalify Digital Associate</div>
                <div className="text-xs text-green-400 flex items-center gap-1">● Active on Instagram</div>
              </div>
            </div>

            <div className="space-y-4 font-sans text-xs md:text-sm">
              {/* Bot: Casual Start */}
              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%]">
                  Hey! 👋 Saw you eyeing the <strong>"Signature Black Hoodie"</strong>. Need help with sizing?
                </div>
              </div>

              {/* User: Simple Question */}
              <div className="flex gap-3 flex-row-reverse">
                <div className="bg-green-600 p-3 rounded-2xl rounded-tr-none text-white max-w-[85%]">
                  Yeah, does it run true to size? I'm usually an L.
                </div>
              </div>

              {/* Bot: Helpful Answer */}
              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%]">
                  It's an oversized fit! So an L will be roomy. If you want a standard fit, go for M.
                  <br /><br />
                  We have 3 left in M! Want me to grab one for you?
                </div>
              </div>

              {/* User: Yes */}
              <div className="flex gap-3 flex-row-reverse">
                <div className="bg-green-600 p-3 rounded-2xl rounded-tr-none text-white max-w-[85%]">
                  Okay cool, I'll take the Medium then.
                </div>
              </div>

              {/* Bot: Closing */}
              <div className="flex gap-3">
                <div className="bg-[#1A1F2E] p-3 rounded-2xl rounded-tl-none text-gray-200 max-w-[85%] border border-green-500/30">
                  Perfect choice! 🖤 Here is your link for the Medium: <span className="text-blue-400 underline cursor-pointer">shop.link/cart-m</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2 text-[10px] md:text-xs font-bold text-green-400">
                <CheckCircle2 size={12} /> CUSTOMER CONVERTED
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

const ProcessFlow = () => {
  const steps = [
    {
      icon: Layers,
      title: "1. Connect Your Accounts",
      desc: "Securely link your Instagram, WhatsApp Business, or Telegram in less than two minutes",
      detail: "One-Click Setup"
    },
    {
      icon: UploadCloud,
      title: "2. Import Your Product Catalog",
      desc: "Simply upload your price list, brochure, or website link. The AI memorizes your inventory to sell effectively",
      detail: "Product Knowledge"
    },
    {
      icon: Sparkles, 
      title: "3. Automate Incoming Inquiries",
      desc: "Customers who message you get instant, human-like replies. We handle FAQs, pricing questions, and support 24/7",
      detail: "24/7 Auto-Pilot"
    },
    {
      icon: Users, 
      title: "4. Proactive Customer Outreach",
      desc: "Have a list of past customers? We can send personalized messages to re-engage them and drive new sales",
      detail: "Growth Campaigns"
    }
  ];

  return (
    <section id="process" className="py-16 md:py-32 bg-[#050508] relative border-t border-white/5">
      <div className="max-w-5xl mx-auto px-4 relative z-10">
        <SectionHeading
          badge="Quick Start Guide"
          title="Simple Setup | Powerful Results"
          subtitle="We catch the people coming to you, and we chase the ones hiding in your lists"
        />

        <div className="relative">
          {/* Vertical Connecting Line (Hidden on mobile) */}
          <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gradient-to-b from-indigo-500/50 via-indigo-500/20 to-transparent hidden md:block"></div>

          <div className="space-y-12 md:space-y-16">
            {steps.map((step, i) => (
              <div key={i} className="relative flex flex-col md:flex-row gap-6 md:gap-8 group">

                {/* Icon Circle - REMOVED the purple check for i === 3 */}
                <div className="flex-shrink-0 relative z-10">
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border bg-[#0F111A] border-white/10 group-hover:border-indigo-500/50 flex items-center justify-center shadow-2xl transition-all duration-300">
                    <step.icon className="w-6 h-6 md:w-8 md:h-8 text-gray-400 group-hover:text-indigo-400" />

                    {/* Step Number Badge */}
                    <div className="absolute -top-2 -right-2 w-5 h-5 md:w-6 md:h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] md:text-xs font-bold text-white border border-[#050508]">
                      {i + 1}
                    </div>
                  </div>
                </div>

                {/* Text Content - REMOVED the purple text check */}
                <div className="flex-1 pt-1 md:pt-2">
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                    <h3 className="text-lg md:text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">
                      {step.title}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-white/5 text-gray-500 border border-white/5 w-fit mt-2 md:mt-0">
                      {step.detail}
                    </span>
                  </div>

                  <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-2xl">
                    {step.desc}
                  </p>

                  {/* Visual Cues kept simple */}
                  {i === 2 && (
                    <div className="mt-3 md:mt-4 flex items-center gap-2 text-xs text-green-400 font-medium">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                      Happens Automatically 24/7
                    </div>
                  )}
                  {i === 3 && (
                    <div className="mt-3 md:mt-4 flex items-center gap-2 text-xs text-indigo-400 font-medium">
                      <UploadCloud size={12} />
                      Requires CSV Upload
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

const SmartBillingSection = () => (
  <section id="smart-billing" className="py-20 bg-[#08090F] border-y border-white/5">
    <div className="max-w-7xl mx-auto px-4">

      {/* 1. SECTION HEADER */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-4">
          <Zap size={12} fill="currentColor" /> Fair Pricing Model
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">
          We Don't Charge for 'Hi'
        </h2>
        <p className="text-gray-400 text-sm md:text-base">
          Stop paying monthly retainers. We charge a <span className="text-white font-bold">flat fee</span> only when a sale is actually made
        </p>
      </div>

      {/* 2. MAIN GRID */}
      <div className="grid lg:grid-cols-12 gap-10 items-center">

        {/* --- LEFT COL: THE PITCH (Back to Green Ticks) --- */}
        <div className="lg:col-span-4">
          <h3 className="text-2xl font-bold text-white mb-4">
            Filter the noise <br />
            Pay only for results
          </h3>

          <p className="text-gray-400 text-sm mb-8 leading-relaxed">
            Most messages are just "Is this available?"
            <br /><br />
            Kwalify AI answers those for free. We only deduct a credit when the AI <strong>completes a meaningful task</strong>—like explaining product details, checking delivery, and sending payment links.
          </p>

          <ul className="space-y-4">
            <li className="flex items-center gap-3">
              <div className="p-1 rounded-full bg-green-500/10">
                <CheckCircle2 size={18} className="text-green-500" />
              </div>
              <span className="text-gray-300 text-sm">Short chats are <span className="text-green-400 font-bold">100% FREE</span></span>
            </li>
            <li className="flex items-center gap-3">
              <div className="p-1 rounded-full bg-green-500/10">
                <CheckCircle2 size={18} className="text-green-500" />
              </div>
              <span className="text-gray-300 text-sm">Spam & Bots filtered out</span>
            </li>
            <li className="flex items-center gap-3">
              <div className="p-1 rounded-full bg-indigo-500/10">
                <Infinity size={18} className="text-indigo-400" />
              </div>
              <span className="text-white text-sm font-medium">One Credit = Unlimited Messages</span>
            </li>
          </ul>
        </div>

        {/* --- RIGHT COL: THE CARDS (Detailed & Structured) --- */}
        <div className="lg:col-span-8 grid md:grid-cols-2 gap-6">

          {/* CARD 1: FREE (Gray, Dimmed) */}
          <div className="rounded-2xl bg-[#0B0C12] border border-white/5 overflow-hidden flex flex-col h-full">

            {/* Window Header */}
            <div className="px-4 py-3 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Casual Visitor</span>
              </div>
              <div className="px-2 py-1 rounded bg-white/5 border border-white/5 text-[10px] font-bold text-gray-500">
                Cost: ₹0
              </div>
            </div>

            {/* Chat Area */}
            <div className="p-4 space-y-3 flex-1 opacity-70">
              {/* Msg 1 */}
              <div className="flex flex-col gap-1 items-start max-w-[85%]">
                <div className="bg-[#1A1F2E] px-3 py-2 rounded-2xl rounded-tl-none text-xs text-gray-300">
                  Hi, price?
                </div>
                <span className="text-[9px] text-gray-600 pl-1">10:00 AM</span>
              </div>

              {/* Msg 2 */}
              <div className="flex flex-col gap-1 items-end max-w-[85%] ml-auto">
                <div className="bg-indigo-900/20 border border-indigo-500/10 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-indigo-200">
                  It is ₹999
                </div>
                <span className="text-[9px] text-gray-600 pr-1">10:00 AM</span>
              </div>

              {/* Msg 3 */}
              <div className="flex flex-col gap-1 items-start max-w-[85%]">
                <div className="bg-[#1A1F2E] px-3 py-2 rounded-2xl rounded-tl-none text-xs text-gray-300">
                  Ok thanks
                </div>
                <span className="text-[9px] text-gray-600 pl-1">10:01 AM</span>
              </div>

              {/* Status */}
              <div className="mt-6 flex justify-center">
                <span className="text-[10px] text-gray-500 bg-white/5 px-2 py-1 rounded-full">User stopped replying</span>
              </div>
            </div>
          </div>

          {/* CARD 2: PAID (Highlighted, Structured) */}
          <div className="rounded-2xl bg-[#0B0C12] border border-indigo-500/30 shadow-2xl shadow-indigo-900/10 overflow-hidden flex flex-col h-full relative">

            {/* Highlight Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>

            {/* Window Header */}
            <div className="px-4 py-3 border-b border-indigo-500/10 bg-indigo-500/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-bold text-white uppercase tracking-wide">Sales Conversation</span>
              </div>
              <div className="px-2 py-1 rounded bg-indigo-500/20 border border-indigo-500/30 text-[10px] font-bold text-indigo-300">
                1 Credit
              </div>
            </div>

            {/* Chat Area */}
            <div className="p-4 space-y-3 flex-1">
              {/* Msg 1 */}
              <div className="flex flex-col gap-1 items-start max-w-[90%]">
                <div className="bg-[#1A1F2E] px-3 py-2 rounded-2xl rounded-tl-none text-xs text-gray-200">
                  What is the material?
                </div>
              </div>

              {/* Msg 2 */}
              <div className="flex flex-col gap-1 items-end max-w-[90%] ml-auto">
                <div className="bg-indigo-600 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-white shadow-md">
                  100% Premium Cotton
                </div>
              </div>

              {/* Msg 3 */}
              <div className="flex flex-col gap-1 items-start max-w-[90%]">
                <div className="bg-[#1A1F2E] px-3 py-2 rounded-2xl rounded-tl-none text-xs text-gray-200">
                  Delivery to Mumbai?
                </div>
                <span className="text-[9px] text-gray-600 pl-1">10:05 AM</span>
              </div>

              {/* Msg 4 */}
              <div className="flex flex-col gap-1 items-end max-w-[90%] ml-auto">
                <div className="bg-indigo-600 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-white shadow-md">
                  2 days if you order now!
                </div>
                <span className="text-[9px] text-gray-500 pr-1">10:06 AM</span>
              </div>

              {/* Msg 5 (Payment) */}
              <div className="flex flex-col gap-1 items-end max-w-[90%] ml-auto">
                <div className="bg-indigo-600/10 border border-indigo-500/50 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-indigo-200">
                  Pay securely: <span className="underline decoration-indigo-400">pay.link/x8z</span> 💳
                </div>
                <span className="text-[9px] text-gray-500 pr-1">10:08 AM</span>
              </div>
            </div>

            {/* Footer */}
            <div className="py-2 bg-indigo-500/10 border-t border-indigo-500/20 flex items-center justify-center gap-1.5">
              <Infinity size={12} className="text-indigo-400" />
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wide">Unlimited Replies Included</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  </section>
);


const ComparisonSection = () => (
  <section className="py-16 md:py-24 bg-[#08090F] border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4">
      <SectionHeading
        badge="The Better Way"
        title="Why we are better than an Agency"
        subtitle="Social Media Agencies charge high retainers and take hours to reply. We are instant and pay-per-result"
      />

      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {/* Competitor 1: Telecaller */}
        <div className="p-5 md:p-8 rounded-3xl bg-[#0F111A] border border-white/5 opacity-70 hover:opacity-100 transition-opacity">
          <div className="mb-4 md:mb-6"><UserPlus className="w-8 h-8 md:w-10 md:h-10 text-red-500" /></div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">Human Telecaller</h3>
          <p className="text-xs md:text-sm text-gray-400 mb-4 md:mb-6">Good for calling, bad for scale</p>
          <ul className="space-y-3 text-xs md:text-sm text-gray-500">
            <li className="flex gap-2"><X size={16} className="text-red-500" /> Salary: ₹18k/month</li>
            <li className="flex gap-2"><X size={16} className="text-red-500" /> 8 Hours/Day Only</li>
            <li className="flex gap-2"><X size={16} className="text-red-500" /> High Training Effort</li>
          </ul>
        </div>

        {/* Competitor 2: Social Agency */}
        <div className="p-5 md:p-8 rounded-3xl bg-[#0F111A] border border-white/5 opacity-70 hover:opacity-100 transition-opacity">
          <div className="mb-4 md:mb-6"><Briefcase className="w-8 h-8 md:w-10 md:h-10 text-orange-500" /></div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">Social Media Agency</h3>
          <p className="text-xs md:text-sm text-gray-400 mb-4 md:mb-6">Great for creative, slow for replies</p>
          <ul className="space-y-3 text-xs md:text-sm text-gray-500">
            <li className="flex gap-2"><X size={16} className="text-orange-500" /> High Monthly Retainer</li>
            <li className="flex gap-2"><X size={16} className="text-orange-500" /> Slow DM Response Time</li>
            <li className="flex gap-2"><X size={16} className="text-orange-500" /> Doesn't do sales closing</li>
          </ul>
        </div>

        {/* US: Kwalify */}
        <div className="p-5 md:p-8 rounded-3xl bg-[#0F111A] border border-indigo-500/50 shadow-2xl shadow-indigo-500/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4"><CheckCircle2 className="w-6 h-6 md:w-8 md:h-8 text-indigo-500" /></div>
          <div className="mb-4 md:mb-6"><Sparkles className="w-8 h-8 md:w-10 md:h-10 text-indigo-400" /></div>
          <h3 className="text-lg md:text-xl font-bold text-white mb-2">Kwalify AI</h3>
          <p className="text-xs md:text-sm text-gray-400 mb-4 md:mb-6">The All-in-One Conversion Engine</p>
          <ul className="space-y-3 text-xs md:text-sm text-gray-300">
            <li className="flex gap-2"><Check size={16} className="text-green-500" /> <strong>Pay Per Qualified Lead</strong></li>
            <li className="flex gap-2"><Check size={16} className="text-green-500" /> 24/7 Instant DMs</li>
            <li className="flex gap-2"><Check size={16} className="text-green-500" /> Handles Sales & Support</li>
            <li className="flex gap-2"><Check size={16} className="text-green-500" /> Filters Junk for Free</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
);

const PricingSection = ({ onSignup }) => {
  const [selectedPlan, setSelectedPlan] = useState(1);

  const plans = [
    {
      name: "Starter Pack",
      price: "₹1,000",
      credits: "85 Leads",
      costPerLead: "₹11.76 / lead",
      desc: "Low risk trial to test the AI on your Instagram or WhatsApp",
      features: [
        "85 Qualified Conversations",
        "Unlimited 'Hi/Hello' Traffic",
        "All Channels Included",
        "30 Days Validity"
      ],
      cta: "Start Trial",
      popular: false,
      action: onSignup
    },
    {
      name: "Growth Pack",
      price: "₹5,000",
      credits: "500 Leads",
      costPerLead: "₹10.00 / lead",
      desc: "Handles ~100 visitors/day, resulting in ~20 Qualified Leads/day",
      features: [
        "500 Qualified Conversations",
        "Unlimited 'Hi/Hello' Traffic",
        "Priority Response Speed",
        "30 Days Validity"
      ],
      cta: "Buy Credits",
      popular: true,
      action: onSignup
    },
    {
      name: "Scale Pack",
      price: "₹10,000",
      credits: "1,200 Leads",
      costPerLead: "₹8.33 / lead",
      desc: "Maximum value with 20% more qualified leads for the same price",
      features: [
        "1,200 Qualified Conversations",
        "Unlimited 'Hi/Hello' Traffic",
        "Dedicated Account Support",
        "45 Days Validity"
      ],
      cta: "Buy Credits",
      popular: false,
      action: onSignup
    }
  ];

  return (
    <section id="pricing" className="py-16 md:py-24 bg-[#050508] border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <SectionHeading
          badge="Prepaid Wallet | Pay as you go"
          title="Start Small, Scale Big."
          subtitle="No monthly subscriptions. Just buy credits when you need them"
        />

        {/* Compact Grid with slightly smaller gap */}
        <div className="grid md:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto mb-16">
          {plans.map((plan, i) => (
            <div
              key={i}
              onClick={() => setSelectedPlan(i)}
              // REDUCED PADDING: p-5 md:p-6 (was p-6 md:p-8)
              className={`relative p-5 md:p-6 rounded-3xl border flex flex-col cursor-pointer transition-all duration-300 transform 
                ${selectedPlan === i
                  ? 'bg-[#0F111A] border-indigo-500/50 shadow-2xl shadow-indigo-900/20 scale-105 z-10'
                  : 'bg-[#08090F] border-white/5 opacity-80 hover:opacity-100 hover:scale-105'
                }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-lg shadow-indigo-500/40">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className={`text-lg font-bold mb-1 ${selectedPlan === i ? 'text-white' : 'text-gray-300'}`}>{plan.name}</h3>
                <div className="text-xs text-indigo-400 font-bold mb-3">{plan.credits}</div>

                <div className="flex items-baseline gap-1">
                  <span className="text-2xl md:text-3xl font-bold text-white tracking-tight">{plan.price}</span>
                </div>
                <div className="inline-block bg-white/5 px-2 py-1 rounded-[6px] text-[10px] text-gray-400 mt-2 border border-white/5">
                  Effective Rate: <span className="text-gray-200">{plan.costPerLead}</span>
                </div>
                <p className="text-gray-400 text-xs mt-3 leading-relaxed">{plan.desc}</p>
              </div>

              <div className="flex-1 space-y-3 mb-6">
                {plan.features.map((feat, j) => (
                  <div key={j} className="flex items-center gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${selectedPlan === i ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/10 text-gray-400'}`}>
                      <Check size={10} />
                    </div>
                    <span className="text-xs text-gray-300">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <Button
                  variant={selectedPlan === i ? 'primary' : 'secondary'}
                  className="w-full mb-2 py-2 text-sm"
                  onClick={plan.action}
                >
                  {plan.cta}
                </Button>
                <div className="text-[9px] text-center text-gray-500">
                  * Plus applicable taxes
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- ROLLOVER BANNER (Also slightly compacted) --- */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#0F111A] border border-green-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -z-10"></div>

            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-green-500" />
            </div>

            <div className="flex-1 text-center md:text-left">
              <h4 className="text-base font-bold text-white mb-1">The "Never Lose" Rollover Guarantee</h4>
              <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
                Worried about unused credits? If you recharge your wallet <strong>before</strong> your current pack expires,
                <span className="text-green-400 font-bold"> 100% of your unused credits carry forward </span>
                to the next month
              </p>
            </div>

            <div className="hidden md:block h-10 w-[1px] bg-white/10"></div>

            <div className="text-center md:text-right flex-shrink-0 mt-4 md:mt-0">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Validity</div>
              <div className="text-xl font-bold text-white">30 - 45 Days</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

const SecuritySection = () => (
  <section className="py-16 bg-[#050508] border-t border-white/5 relative overflow-hidden">
    
    {/* Background Pattern */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl opacity-20 pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent"></div>
    </div>

    <div className="max-w-7xl mx-auto px-4 relative z-10">
      <SectionHeading
        badge="Enterprise Security"
        title="Your Business Data is Yours"
        subtitle="We adhere to strict privacy standards to keep your customer lists and sales data secure"
      />

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        
        {/* Card 1: Official API */}
        <div className="p-6 rounded-2xl bg-[#0F111A] border border-white/5 hover:border-green-500/20 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center mb-4 text-green-500 group-hover:scale-110 transition-transform">
            <ShieldCheck size={20} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Meta Verified Partner</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            We use official WhatsApp & Instagram APIs. This ensures your account is never banned for automation and your data remains compliant
          </p>
        </div>

        {/* Card 2: Encryption */}
        <div className="p-6 rounded-2xl bg-[#0F111A] border border-white/5 hover:border-indigo-500/20 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-4 text-indigo-400 group-hover:scale-110 transition-transform">
            <Lock size={20} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Bank-Grade Encryption</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            All customer chats and phone numbers are encrypted. We cannot see your data, and we definitely do not sell it to third parties
          </p>
        </div>

        {/* Card 3: Ownership */}
        <div className="p-6 rounded-2xl bg-[#0F111A] border border-white/5 hover:border-blue-500/20 transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 text-blue-400 group-hover:scale-110 transition-transform">
            <Server size={20} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">100% Data Ownership</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            You can export your leads or delete your account data at any time. You retain full ownership of your customer relationships
          </p>
        </div>

      </div>
    </div>
  </section>
);

const FaqItem = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/10 last:border-0">
      <button
        className="w-full py-5 md:py-6 flex items-center justify-between text-left focus:outline-none group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-base md:text-lg font-medium text-white group-hover:text-indigo-400 transition-colors pr-8 leading-snug">{q}</span>
        {isOpen ? <Minus className="text-indigo-400 flex-shrink-0" /> : <Plus className="text-gray-500 flex-shrink-0" />}
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
        <p className="text-gray-400 leading-relaxed text-sm md:text-base">{a}</p>
      </div>
    </div>
  );
};

const FAQ = () => (
  <section className="py-16 md:py-24 bg-[#08090F] border-t border-white/5">
    <div className="max-w-3xl mx-auto px-4">
      <SectionHeading
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about our credits and billing"
      />

      <div className="space-y-2">
        <FaqItem
          q="Do I get charged if a customer just says 'Hi' and leaves?"
          a="No. We filter out time-wasters for free. You are only charged 1 Credit (₹10) when the AI has a meaningful conversation, answers specific questions, or detects buying interest. Short, abandoned chats are on the house."
        />
        <FaqItem
          q="How does the AI know about my specific products and prices?"
          a="It's instant. You simply upload your Website Link, Instagram Page, or a PDF Price List. The AI reads it in seconds and uses that information to answer customer queries accurately."
        />
        <FaqItem
          q="Do I have to pay WhatsApp/Meta fees separately?"
          a="Yes, and this saves you money. We don't mark up message costs. You pay us for the Intelligence (Credits), and you pay Meta directly for the message transmission (approx ₹0.80 per conversation in India). This is the most transparent and cheapest way to scale."
        />
        <FaqItem
          q="Do my credits expire?"
          a="Credits are valid for 30 days. However, we have a 'Rollover Benefit': if you top-up your wallet before the expiry date, your unused credits carry forward to the next month. You never lose them as long as you stay active."
        />
        <FaqItem
          q="Can I use my existing WhatsApp Number?"
          a="Yes! You connect your own WhatsApp Business API number, Instagram Professional Account, or Telegram Bot. You own your audience and data completely."
        />
      </div>
    </div>
  </section>
);

const Footer = ({ onOpenPrivacy }) => (
  <footer className="bg-[#020203] text-gray-400 py-12 md:py-16 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

      <div className="flex items-center justify-center gap-2 mb-6">
        {/* Logo */}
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
        We turn stagnant databases into active conversations and revenue
      </p>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-12">
        <a href="mailto:contact@kwalify.ai" className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors">
          <Mail size={18} className="text-indigo-400" />
          <span>contact@kwalify.ai</span>
        </a>
        

        {/* --- PRIVACY POLICY BUTTON ADDED HERE --- */}
        <button 
          onClick={onOpenPrivacy}
          className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors"
        >
          <ShieldCheck size={18} className="text-indigo-400" />
          <span>Privacy Policy</span>
        </button>

      </div>

      <div className="pt-8 border-t border-white/5 text-xs text-gray-600">
        © 2025 Kwalify Inc. All rights reserved.
      </div>
    </div>
  </footer>
);

// Main Layout Component
const LandingPage = ({ onLogin, onSignup, onOpenPrivacy }) => (
  <div className="min-h-screen bg-[#050508] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
    <Navbar onLogin={onLogin} onSignup={onSignup} />
    <Hero onSignup={onSignup} />
    <ChannelMatrix />
    <HumanLikeAISection />
    <ProcessFlow />
    <SmartBillingSection />
    <ComparisonSection />
    <PricingSection onSignup={onSignup} />
    <SecuritySection />
    <FAQ />
    <Footer onOpenPrivacy={onOpenPrivacy} />
  </div>
);

export default LandingPage;