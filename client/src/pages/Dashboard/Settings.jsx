import React, { useState, useEffect } from 'react';
import { 
  Save, User, MessageSquare, Clock, Globe, Smartphone, 
  Send, Mail, Loader2, Smile, Briefcase, MapPin, Link as LinkIcon
} from 'lucide-react';
import Card from '../../components/ui/Card';
import InputGroup from '../../components/ui/InputGroup';
import Button from '../../components/ui/Button';

const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    // 1. Agent Settings
    agentConfig: {
      botName: '',          
      language: 'en-US',    
      greeting: '',         
      tone: 'Professional',
      emojiUsage: 'Minimal',    
      responseLength: 'Concise', 
      typingDelay: 2,            
    },
    // 2. Connections
    integrations: {
      twilioAccountSid: '',
      twilioAuthToken: '',
      twilioPhoneNumber: '',
      telegramBotToken: '',
      emailProvider: 'smtp',
      smtpHost: '',
      smtpPort: 587,
      smtpUser: '',
      smtpPass: ''
    },
    // 3. Extensive Profile
    profile: {
      fullName: '',
      email: '',
      phoneNumber: '',   // New
      jobTitle: '',      // New
      companyName: '',   // New
      website: '',       // New
      location: ''       // New
    }
  });

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/client/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({
            ...prev,
            agentConfig: { ...prev.agentConfig, ...(data.agentConfig || {}) },
            integrations: { ...prev.integrations, ...(data.integrations || {}) },
            profile: { ...prev.profile, ...(data.profile || {}) },
          }));
        }
      } catch (error) {
        console.error("Load failed", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Handlers
  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/client/settings', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Failed to save");
      setMessage({ type: 'success', text: 'Settings saved successfully' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Could not save settings' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-indigo-500"/></div>;

  return (
    <div className="min-h-screen p-6 md:p-8 animate-in fade-in pb-24 bg-black text-zinc-100">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Settings</h2>
            <p className="text-gray-400 text-sm">Manage your agent, connections, and personal profile.</p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            {message && <span className={message.type === 'error' ? "text-red-400" : "text-green-400"}>{message.text}</span>}
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4" />} Save Changes
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* --- LEFT COLUMN (Agent & Connections) --- */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* 1. AGENT IDENTITY & BEHAVIOR */}
            <Card>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                <div className="p-2 bg-indigo-500/10 rounded-lg"><User className="w-5 h-5 text-indigo-400" /></div>
                <h3 className="text-lg font-bold text-white">Agent Settings</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <InputGroup 
                  label="Bot Name" 
                  placeholder="e.g. Maya"
                  value={formData.agentConfig.botName}
                  onChange={(e) => handleChange('agentConfig', 'botName', e.target.value)}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Primary Language</label>
                  <select 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 px-4 text-white focus:border-indigo-500 outline-none"
                    value={formData.agentConfig.language}
                    onChange={(e) => handleChange('agentConfig', 'language', e.target.value)}
                  >
                    <option value="en-US">English</option>
                    <option value="es-ES">Spanish</option>
                    <option value="fr-FR">French</option>
                    <option value="hi-IN">Hindi</option>
                  </select>
                </div>
              </div>

              <InputGroup 
                label="Default Greeting" 
                placeholder="Hi there! I'm Maya from AgentX..."
                multiline
                value={formData.agentConfig.greeting}
                onChange={(e) => handleChange('agentConfig', 'greeting', e.target.value)}
              />

              {/* Chat Style */}
              <div className="mt-8 pt-6 border-t border-white/5 space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="w-5 h-5 text-emerald-500"/>
                  <h4 className="font-semibold text-white">Chat Style</h4>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Tone</label>
                    <select 
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 px-4 text-white focus:border-indigo-500 outline-none"
                      value={formData.agentConfig.tone}
                      onChange={(e) => handleChange('agentConfig', 'tone', e.target.value)}
                    >
                      <option>Professional</option>
                      <option>Friendly & Casual</option>
                      <option>Direct (Sales Mode)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-2">
                       <Smile className="w-4 h-4 text-gray-500" /> Emoji Usage
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                       {['None', 'Minimal', 'Frequent'].map((option) => (
                         <div 
                           key={option}
                           onClick={() => handleChange('agentConfig', 'emojiUsage', option)}
                           className={`
                             text-center py-2 rounded-lg text-sm cursor-pointer border transition-all
                             ${formData.agentConfig.emojiUsage === option 
                               ? 'bg-indigo-600 border-indigo-500 text-white' 
                               : 'bg-zinc-900 border-zinc-800 text-gray-400 hover:bg-zinc-800'}
                           `}
                         >
                           {option}
                         </div>
                       ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" /> Typing Delay
                    </label>
                    <span className="text-indigo-500 font-medium">{formData.agentConfig.typingDelay}s</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" step="1"
                    className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    value={formData.agentConfig.typingDelay}
                    onChange={(e) => handleChange('agentConfig', 'typingDelay', Number(e.target.value))}
                  />
                </div>
              </div>
            </Card>

            {/* 2. CONNECTIONS */}
            <Card>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                <div className="p-2 bg-green-500/10 rounded-lg"><Globe className="w-5 h-5 text-green-400" /></div>
                <div>
                  <h3 className="text-lg font-bold text-white">Connections</h3>
                  <p className="text-xs text-gray-500">Connect your WhatsApp, Telegram & Email.</p>
                </div>
              </div>
              <div className="space-y-8">
                {/* Twilio */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Smartphone className="w-4 h-4 text-indigo-500"/> WhatsApp / SMS (Twilio)
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 space-y-4">
                     <InputGroup 
                       label="Account SID" 
                       placeholder="ACxxxxxxxx..." 
                       value={formData.integrations.twilioAccountSid}
                       onChange={(e) => handleChange('integrations', 'twilioAccountSid', e.target.value)}
                     />
                     <div className="grid md:grid-cols-2 gap-4">
                        <InputGroup 
                          label="Auth Token" 
                          type="password"
                          placeholder="••••••••" 
                          value={formData.integrations.twilioAuthToken}
                          onChange={(e) => handleChange('integrations', 'twilioAuthToken', e.target.value)}
                        />
                        <InputGroup 
                          label="From Number" 
                          placeholder="+1 555 000 0000" 
                          value={formData.integrations.twilioPhoneNumber}
                          onChange={(e) => handleChange('integrations', 'twilioPhoneNumber', e.target.value)}
                        />
                     </div>
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Mail className="w-4 h-4 text-orange-500"/> Email Configuration
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 space-y-4">
                     <div className="grid md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                          <InputGroup 
                            label="SMTP Host" 
                            placeholder="smtp.gmail.com" 
                            value={formData.integrations.smtpHost}
                            onChange={(e) => handleChange('integrations', 'smtpHost', e.target.value)}
                          />
                        </div>
                        <InputGroup 
                          label="Port" 
                          placeholder="587" 
                          value={formData.integrations.smtpPort}
                          onChange={(e) => handleChange('integrations', 'smtpPort', e.target.value)}
                        />
                     </div>
                     <div className="grid md:grid-cols-2 gap-4">
                        <InputGroup 
                          label="Username" 
                          placeholder="email@domain.com" 
                          value={formData.integrations.smtpUser}
                          onChange={(e) => handleChange('integrations', 'smtpUser', e.target.value)}
                        />
                        <InputGroup 
                          label="Password" 
                          type="password"
                          placeholder="••••••••" 
                          value={formData.integrations.smtpPass}
                          onChange={(e) => handleChange('integrations', 'smtpPass', e.target.value)}
                        />
                     </div>
                  </div>
                </div>
                
                {/* Telegram */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Send className="w-4 h-4 text-blue-500"/> Telegram Bot
                  </div>
                  <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
                     <InputGroup 
                       label="Bot Token" 
                       type="password"
                       placeholder="123456:ABC-DEF..." 
                       value={formData.integrations.telegramBotToken}
                       onChange={(e) => handleChange('integrations', 'telegramBotToken', e.target.value)}
                     />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* --- RIGHT COLUMN (Extensive Profile) --- */}
          <div className="space-y-6">
            
            <Card className="h-full">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
                 <div className="p-2 bg-purple-500/10 rounded-lg"><User className="w-5 h-5 text-purple-400" /></div>
                 <h3 className="text-lg font-bold text-white">My Profile</h3>
              </div>
              
              <div className="space-y-6">
                
                {/* Personal Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Personal Details
                  </div>
                  <InputGroup 
                    label="Full Name" 
                    value={formData.profile.fullName}
                    onChange={(e) => handleChange('profile', 'fullName', e.target.value)}
                  />
                  <InputGroup 
                    label="Job Title" 
                    placeholder="e.g. Sales Manager"
                    icon={<Briefcase className="w-4 h-4 text-gray-500"/>}
                    value={formData.profile.jobTitle}
                    onChange={(e) => handleChange('profile', 'jobTitle', e.target.value)}
                  />
                </div>

                {/* Contact Info */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Contact Information
                  </div>
                  <InputGroup 
                    label="Work Email" 
                    value={formData.profile.email}
                    icon={<Mail className="w-4 h-4 text-gray-500"/>}
                    onChange={(e) => handleChange('profile', 'email', e.target.value)}
                  />
                  <InputGroup 
                    label="Phone Number" 
                    placeholder="+1 (555) 000-0000"
                    icon={<Smartphone className="w-4 h-4 text-gray-500"/>}
                    value={formData.profile.phoneNumber}
                    onChange={(e) => handleChange('profile', 'phoneNumber', e.target.value)}
                  />
                </div>

                {/* Organization Info */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Organization
                  </div>
                  <InputGroup 
                    label="Company Name" 
                    placeholder="Acme Corp"
                    value={formData.profile.companyName}
                    onChange={(e) => handleChange('profile', 'companyName', e.target.value)}
                  />
                  <InputGroup 
                    label="Website" 
                    placeholder="https://acme.com"
                    icon={<LinkIcon className="w-4 h-4 text-gray-500"/>}
                    value={formData.profile.website}
                    onChange={(e) => handleChange('profile', 'website', e.target.value)}
                  />
                   <InputGroup 
                    label="Location / HQ" 
                    placeholder="New York, USA"
                    icon={<MapPin className="w-4 h-4 text-gray-500"/>}
                    value={formData.profile.location}
                    onChange={(e) => handleChange('profile', 'location', e.target.value)}
                  />
                </div>

              </div>
            </Card>
          </div>
        </div>
        
        {/* Mobile Save Button */}
        <div className="fixed bottom-6 right-6 md:hidden z-50">
          <Button onClick={handleSave} disabled={saving} className="rounded-full w-14 h-14 !p-0 flex items-center justify-center shadow-2xl shadow-indigo-500/50">
             {saving ? <Loader2 className="w-6 h-6 animate-spin"/> : <Save className="w-6 h-6" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;