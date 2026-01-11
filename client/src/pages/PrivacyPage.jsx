import React from 'react';
import { ArrowLeft, Shield, Lock, Globe, Server, UserCheck, Scale, FileText } from 'lucide-react';

const PrivacyPage = ({ onBack }) => (
  <div className="min-h-screen bg-[#050508] text-gray-300 font-sans selection:bg-indigo-500/30 animate-in fade-in duration-300">
    
    <nav className="border-b border-white/5 bg-[#050508]/90 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-24 flex items-center justify-between">
        
        <div className="flex items-center gap-3">
          <svg className="w-7 h-7 md:w-9 md:h-9 drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="100" height="100" rx="20" fill="#0F111A" />
            <rect x="20" y="20" width="25" height="60" rx="4" fill="url(#grad-privacy)" />
            <path d="M55 20H80L60 50L80 80H55L35 50L55 20Z" fill="white" />
            <defs>
              <linearGradient id="grad-privacy" x1="20" y1="20" x2="45" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Kwalify<span className="text-indigo-400">.AI</span>
          </span>
          <span className="ml-3 px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-gray-500 border border-white/5 uppercase tracking-wider hidden sm:inline-block">
            Legal Center
          </span>
        </div>

        <button 
          onClick={onBack}
          className="group flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/5"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="hidden sm:inline">Back to </span>App
        </button>
      </div>
    </nav>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="flex flex-col lg:flex-row gap-12">

        <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
          <div className="sticky top-32 space-y-8">
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Table of Contents</h3>
              <nav className="space-y-1 border-l border-white/10">
                {['Introduction', 'Definitions', 'Data Collection', 'Data Usage', 'AI Policy', 'Data Sharing', 'Retention', 'Security', 'User Rights', 'Cookies', 'Contact'].map((item) => (
                  <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="block pl-4 py-1.5 text-sm text-gray-400 hover:text-white hover:border-l hover:border-indigo-500 -ml-[1px] transition-colors">
                    {item}
                  </a>
                ))}
              </nav>
            </div>
            
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <Shield size={20} className="text-indigo-400 mb-2" />
              <p className="text-xs text-indigo-200 font-medium">Verified Compliant</p>
              <p className="text-[10px] text-indigo-400/70 mt-1">GDPR & CCPA Ready</p>
            </div>
          </div>
        </aside>

        <main className="flex-1 max-w-4xl">
          
          <div className="mb-12 border-b border-white/5 pb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">Privacy Policy</h1>
            <div className="flex flex-wrap gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-2"><Globe size={14} /> Effective: January 1, 2026</span>
              <span className="flex items-center gap-2"><Server size={14} /> Version 2.4 (Global)</span>
              <span className="flex items-center gap-2"><FileText size={14} /> SaaS & AI Clauses</span>
            </div>
          </div>

          <div className="space-y-16 text-sm md:text-base leading-relaxed text-gray-400">
            
            <section id="introduction" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">1. Introduction</h2>
              <p className="mb-4">
                Kwalify Inc. ("we," "our," or "us") operates the Kwalify.AI platform (the "Service"). We are committed to protecting the privacy and security of your data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our AI Sales Assistant services.
              </p>
              <p className="p-4 bg-white/5 border border-white/10 rounded-lg text-gray-300">
                By accessing or using our Service, you signify that you have read, understood, and agree to our collection, storage, use, and disclosure of your personal information as described in this Privacy Policy and our Terms of Service.
              </p>
            </section>

            <section id="definitions" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">2. Definitions</h2>
              <ul className="space-y-4">
                <li className="pl-4 border-l-2 border-white/10">
                  <strong className="text-white block mb-1">Account</strong>
                  <span>A unique account created for You to access our Service or parts of our Service.</span>
                </li>
                <li className="pl-4 border-l-2 border-white/10">
                  <strong className="text-white block mb-1">Affiliate</strong>
                  <span>An entity that controls, is controlled by, or is under common control with a party, where "control" means ownership of 50% or more of the shares, equity interest, or other securities entitled to vote for election of directors or other managing authority.</span>
                </li>
                <li className="pl-4 border-l-2 border-white/10">
                  <strong className="text-white block mb-1">Personal Data</strong>
                  <span>Any information that relates to an identified or identifiable individual.</span>
                </li>
                <li className="pl-4 border-l-2 border-white/10">
                  <strong className="text-white block mb-1">Service Provider</strong>
                  <span>Any natural or legal person who processes the data on behalf of the Company. It refers to third-party companies or individuals employed by the Company to facilitate the Service, to provide the Service on behalf of the Company, to perform services related to the Service, or to assist the Company in analyzing how the Service is used.</span>
                </li>
              </ul>
            </section>

            <section id="data-collection" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">3. Information We Collect</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-white font-medium mb-2">A. Personal Data</h3>
                  <p>While using Our Service, We may ask You to provide Us with certain personally identifiable information that can be used to contact or identify You. Personally identifiable information may include, but is not limited to:</p>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>Email address</li>
                    <li>First name and last name</li>
                    <li>Phone number</li>
                    <li>Business name and Industry</li>
                    <li>Usage Data</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-white font-medium mb-2">B. Usage Data</h3>
                  <p>Usage Data is collected automatically when using the Service. Usage Data may include information such as Your Device's Internet Protocol address (e.g. IP address), browser type, browser version, the pages of our Service that You visit, the time and date of Your visit, the time spent on those pages, unique device identifiers and other diagnostic data.</p>
                </div>
                <div>
                  <h3 className="text-white font-medium mb-2">C. Platform Data (Third-Party Integrations)</h3>
                  <p>If you choose to connect your account to third-party services (e.g., WhatsApp Business API, Instagram Graph API, Telegram Bot API), we collect and process the following strictly for the purpose of providing the Service:</p>
                  <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-500">
                    <li>Message content (text, media) and timestamps for AI generation contexts.</li>
                    <li>User IDs, Display Names, and public profile information of your end-users (customers).</li>
                    <li><strong>Note:</strong> We do not claim ownership of your customer data. You retain full rights to the conversation history generated through our platform.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="data-usage" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">4. Use of Your Information</h2>
              <p className="mb-4">The Company may use Personal Data for the following purposes:</p>
              <ul className="space-y-3">
                <li className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                  <span><strong>To provide and maintain our Service:</strong> Including to monitor the usage of our Service and to ensure the operational stability of our AI agents.</span>
                </li>
                <li className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                  <span><strong>To manage Your Account:</strong> To manage Your registration as a user of the Service. The Personal Data You provide can give You access to different functionalities of the Service that are available to You as a registered user.</span>
                </li>
                <li className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                  <span><strong>For the performance of a contract:</strong> The development, compliance and undertaking of the purchase contract for the products, items or services You have purchased or of any other contract with Us through the Service.</span>
                </li>
                <li className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                  <span><strong>To contact You:</strong> To contact You by email, telephone calls, SMS, or other equivalent forms of electronic communication, regarding updates or informative communications related to the functionalities, products or contracted services, including security updates, when necessary or reasonable for their implementation.</span>
                </li>
              </ul>
            </section>

            <section id="ai-policy" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Lock size={20} className="text-indigo-400"/> 5. AI & Data Isolation Policy</h2>
              <p className="mb-4">We understand the sensitivity of your business data. Our approach to Artificial Intelligence training is strict and transparent:</p>
              
              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div className="bg-[#0F111A] p-5 rounded-xl border border-white/5">
                  <h4 className="text-white font-bold mb-2">No Foundation Model Training</h4>
                  <p className="text-sm text-gray-400">We do <strong>not</strong> use your proprietary customer conversations, uploaded knowledge bases, product catalogs, or sales data to train our foundational public AI models. Your data remains isolated to your account instance.</p>
                </div>
                <div className="bg-[#0F111A] p-5 rounded-xl border border-white/5">
                  <h4 className="text-white font-bold mb-2">Data Segregation</h4>
                  <p className="text-sm text-gray-400">Your Knowedge Base and Agent configurations are logically segregated in our vector databases. Queries generated by your agent only access your specific namespace within our infrastructure.</p>
                </div>
              </div>
            </section>

            <section id="data-sharing" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">6. Disclosure of Your Information</h2>
              <p className="mb-4">We may share Your personal information in the following situations:</p>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-1 h-full min-h-[50px] bg-white/10 rounded-full"></div>
                  <div>
                    <h4 className="text-white font-bold text-sm">With Service Providers</h4>
                    <p className="text-sm mt-1">We may share Your personal information with Service Providers to monitor and analyze the use of our Service, for payment processing, or to contact You. This includes cloud infrastructure providers (AWS) and AI inference providers.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-1 h-full min-h-[50px] bg-white/10 rounded-full"></div>
                  <div>
                    <h4 className="text-white font-bold text-sm">For Business Transfers</h4>
                    <p className="text-sm mt-1">We may share or transfer Your personal information in connection with, or during negotiations of, any merger, sale of Company assets, financing, or acquisition of all or a portion of Our business to another company.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-1 h-full min-h-[50px] bg-white/10 rounded-full"></div>
                  <div>
                    <h4 className="text-white font-bold text-sm">With Your Consent</h4>
                    <p className="text-sm mt-1">We may disclose Your personal information for any other purpose with Your explicit consent.</p>
                  </div>
                </div>
              </div>
            </section>

            <section id="retention" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">7. Retention of Your Personal Data</h2>
              <p className="mb-4">
                The Company will retain Your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy. We will retain and use Your Personal Data to the extent necessary to comply with our legal obligations (for example, if we are required to retain your data to comply with applicable laws), resolve disputes, and enforce our legal agreements and policies.
              </p>
              <p>
                The Company will also retain Usage Data for internal analysis purposes. Usage Data is generally retained for a shorter period of time, except when this data is used to strengthen the security or to improve the functionality of Our Service, or We are legally obligated to retain this data for longer time periods.
              </p>
            </section>

            <section id="security" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">8. Security of Your Personal Data</h2>
              <p>
                The security of Your Personal Data is important to Us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While We strive to use commercially acceptable means to protect Your Personal Data, We cannot guarantee its absolute security.
              </p>
              <ul className="mt-4 space-y-2 list-disc pl-5 text-gray-500">
                <li><strong>Encryption at Rest:</strong> We use AES-256 encryption for database storage.</li>
                <li><strong>Encryption in Transit:</strong> All data transmitted between your client and our servers is encrypted using TLS 1.3.</li>
                <li><strong>Access Control:</strong> We enforce strict Role-Based Access Control (RBAC) and Multi-Factor Authentication (MFA) for internal employee access to critical infrastructure.</li>
              </ul>
            </section>

            <section id="user-rights" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">9. Your Data Rights (GDPR & CCPA)</h2>
              <p className="mb-4">Depending on your location, you may have specific rights regarding your personal data:</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-[#0F111A] p-4 rounded-lg border border-white/5">
                  <h4 className="text-white font-bold text-sm mb-1">Right to Access</h4>
                  <p className="text-xs">You have the right to request copies of your personal data.</p>
                </div>
                <div className="bg-[#0F111A] p-4 rounded-lg border border-white/5">
                  <h4 className="text-white font-bold text-sm mb-1">Right to Rectification</h4>
                  <p className="text-xs">You have the right to request that we correct any information you believe is inaccurate.</p>
                </div>
                <div className="bg-[#0F111A] p-4 rounded-lg border border-white/5">
                  <h4 className="text-white font-bold text-sm mb-1">Right to Erasure</h4>
                  <p className="text-xs">You have the right to request that we erase your personal data, under certain conditions.</p>
                </div>
                <div className="bg-[#0F111A] p-4 rounded-lg border border-white/5">
                  <h4 className="text-white font-bold text-sm mb-1">Right to Restrict Processing</h4>
                  <p className="text-xs">You have the right to request that we restrict the processing of your personal data.</p>
                </div>
              </div>
            </section>

            <section id="cookies" className="scroll-mt-32">
              <h2 className="text-xl font-bold text-white mb-4">10. Cookies & Tracking Technologies</h2>
              <p className="mb-4">
                We use Cookies and similar tracking technologies to track the activity on Our Service and store certain information. Tracking technologies used are beacons, tags, and scripts to collect and track information and to improve and analyze Our Service. The technologies We use may include:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 bg-white/5 rounded border border-white/5">
                  <strong className="text-white block text-sm">Essential Cookies</strong>
                  <span className="text-xs">Required for authentication, security, and session management. These cannot be disabled.</span>
                </div>
                <div className="p-3 bg-white/5 rounded border border-white/5">
                  <strong className="text-white block text-sm">Analytics Cookies</strong>
                  <span className="text-xs">Used to collect data on website usage to help us improve the user experience (e.g., Google Analytics).</span>
                </div>
              </div>
            </section>
            
            <section id="contact" className="scroll-mt-32 border-t border-white/10 pt-10">
              <h2 className="text-xl font-bold text-white mb-4">11. Contact Us</h2>
              <p className="mb-6">
                If you have questions or comments about this Privacy Policy, please contact our Data Protection Officer (DPO):
              </p>
              <div className="bg-[#0F111A] p-6 rounded-xl border border-white/10 inline-block pr-12">
                <div className="text-white font-bold mb-1">Kwalify Inc.</div>
                <div className="text-sm text-gray-500 mb-4">Attn: Privacy Compliance Team</div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center"><UserCheck size={14}/></div>
                    <span>contact@kwalify.ai</span>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>

    <footer className="py-8 border-t border-white/5 text-center text-xs text-gray-600 bg-[#020203]">
      <div className="max-w-7xl mx-auto px-4">
        © 2026 Kwalify Inc. All rights reserved. | <span className="hover:text-gray-400 cursor-pointer">Terms of Service</span> | <span className="hover:text-gray-400 cursor-pointer">Security</span>
      </div>
    </footer>
  </div>
);

const Check = ({ size, className }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="3" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default PrivacyPage;