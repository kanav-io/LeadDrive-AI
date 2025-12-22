import React, { useState, useEffect } from 'react';
import { 
  Save, User, MessageSquare, Clock, Globe, Smartphone, 
  Send, Mail, Loader2, Smile, ShieldAlert,
  AlertCircle, ThumbsUp, XCircle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input'; 
import { extractValidationErrors } from '../../utils/formUtils'; 
import { apiFetch } from '../../utils/api';

// --- LOCAL TEXTAREA COMPONENT ---
const TextArea = ({ label, error, required, className = "", ...props }) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && (
      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">
        {/* ONLY CHANGE: indigo-500 to red-500 */}
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <textarea 
      className={`
        w-full bg-[#08090F] rounded-xl px-4 py-3 text-white outline-none transition-all min-h-[100px] resize-y
        border ${error 
          ? 'border-red-500/50 focus:border-red-500' 
          : 'border-white/10 focus:border-indigo-500 hover:border-white/20'
        }
        placeholder:text-gray-600 text-sm leading-relaxed
      `}
      {...props}
    />
    {error && (
      <p className="text-xs text-red-400 flex items-center gap-1 animate-in slide-in-from-top-1 pl-1">
        <AlertCircle className="w-3 h-3" /> {error}
      </p>
    )}
  </div>
);

// 1. Destructure onProfileUpdate from props
const SettingsPage = ({ onProfileUpdate }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // Password Change State
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const [formData, setFormData] = useState({
    agentConfig: {
      botName: '',          
      language: 'en-US',    
      greeting: '',         
      tone: 'Professional',
      emojiUsage: 'Minimal',    
      responseLength: 'Concise', 
      typingDelay: 2,            
    },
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
    profile: {
      fullName: '',
      email: '',
      phoneNumber: '',
      jobTitle: '',
      companyName: '',
      website: '',
      location: ''
    }
  });

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await apiFetch('/api/client/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({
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

  const handleChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
    
    const errorKey = `${section}.${field}`;
    if (fieldErrors[errorKey]) {
      const newErrors = { ...fieldErrors };
      delete newErrors[errorKey];
      setFieldErrors(newErrors);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setGlobalMessage(null);

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/client/settings', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.details) {
          const errors = extractValidationErrors(data);
          setFieldErrors(errors);
          setGlobalMessage({ type: 'error', text: 'Please fix the highlighted errors.' });
        } else {
          throw new Error(data.error || "Failed to save");
        }
        return;
      }

      setFieldErrors({}); 
      setFormData(prev => ({
        agentConfig: { ...prev.agentConfig, ...(data.agentConfig || {}) },
        integrations: { ...prev.integrations, ...(data.integrations || {}) },
        profile: { ...prev.profile, ...(data.profile || {}) },
      }));
      setGlobalMessage({ type: 'success', text: 'Settings saved successfully' });
      
      // 2. CRITICAL: Notify Parent Dashboard to clear alerts
      if (onProfileUpdate) {
        await onProfileUpdate();
      }

      setTimeout(() => setGlobalMessage(null), 3000);

    } catch (error) {
      setGlobalMessage({ type: 'error', text: error.message || 'Could not save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordMessage(null);

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwords.current,
          newPassword: passwords.new
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 400 && data.details) {
          const errors = extractValidationErrors(data);
          const firstError = Object.values(errors)[0]; 
          throw new Error(firstError || 'Invalid password data');
        }
        throw new Error(data.error || 'Failed to update password');
      }

      setPasswordMessage({ type: 'success', text: 'Password updated successfully!' });
      setPasswords({ current: '', new: '' });
      setTimeout(() => setPasswordMessage(null), 3000);
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error.message });
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500"/></div>;

  return (
    <div className="space-y-8 animate-in fade-in pb-24 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Settings</h2>
          <p className="text-gray-400 text-sm">Manage your agent, connections, and personal profile.</p>
        </div>
        <div className="hidden md:flex items-center gap-4">
          {globalMessage && (
             <div className={`text-sm px-3 py-1.5 rounded-lg flex items-center gap-2 ${globalMessage.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
               {globalMessage.type === 'error' ? <XCircle className="w-4 h-4"/> : <ThumbsUp className="w-4 h-4"/>}
               {globalMessage.text}
             </div>
          )}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4" />} 
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* --- LEFT COLUMN (Agent & Connections) --- */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. AGENT CONFIG */}
          <Card className="bg-[#0F111A] border-white/5">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="p-2 bg-indigo-500/10 rounded-lg"><User className="w-5 h-5 text-indigo-400" /></div>
              <h3 className="text-lg font-bold text-white">Agent Settings</h3>
            </div>
            
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Input 
                  label="Bot Name" 
                  placeholder="e.g. John"
                  value={formData.agentConfig.botName}
                  onChange={(e) => handleChange('agentConfig', 'botName', e.target.value)}
                  error={fieldErrors['agentConfig.botName']}
                  required
                />
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 ml-1">Primary Language</label>
                  <select 
                    className="w-full bg-[#08090F] border border-white/10 rounded-xl py-3.5 px-4 text-white focus:border-indigo-500 outline-none text-sm"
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

              <TextArea 
                label="Default Greeting" 
                placeholder="Hi there! I'm John from AgentX..."
                value={formData.agentConfig.greeting}
                onChange={(e) => handleChange('agentConfig', 'greeting', e.target.value)}
                error={fieldErrors['agentConfig.greeting']}
                required
              />

              {/* Chat Style */}
              <div className="pt-6 border-t border-white/5 space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-5 h-5 text-emerald-500"/>
                  <h4 className="font-semibold text-white">Chat Style</h4>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 ml-1">Tone</label>
                    <select 
                      className="w-full bg-[#08090F] border border-white/10 rounded-xl py-3.5 px-4 text-white focus:border-indigo-500 outline-none text-sm"
                      value={formData.agentConfig.tone}
                      onChange={(e) => handleChange('agentConfig', 'tone', e.target.value)}
                    >
                      <option>Professional</option>
                      <option>Friendly</option>
                      <option>Urgent</option>
                      <option>Witty</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-2 ml-1">
                       Emoji Usage
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                       {['None', 'Minimal', 'Moderate', 'Heavy'].map((option) => (
                         <div 
                           key={option}
                           onClick={() => handleChange('agentConfig', 'emojiUsage', option)}
                           className={`
                             text-center py-2.5 rounded-lg text-xs cursor-pointer border transition-all font-medium
                             ${formData.agentConfig.emojiUsage === option 
                               ? 'bg-indigo-600 border-indigo-500 text-white' 
                               : 'bg-[#08090F] border-white/10 text-gray-400 hover:bg-white/5'}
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
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider flex items-center gap-2 ml-1">
                      Typing Delay
                    </label>
                    <span className="text-indigo-400 font-bold text-sm">{formData.agentConfig.typingDelay}s</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" step="1"
                    className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    value={formData.agentConfig.typingDelay}
                    onChange={(e) => handleChange('agentConfig', 'typingDelay', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* 2. INTEGRATIONS */}
          <Card className="bg-[#0F111A] border-white/5">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="p-2 bg-green-500/10 rounded-lg"><Globe className="w-5 h-5 text-green-400" /></div>
              <div>
                <h3 className="text-lg font-bold text-white">Connections</h3>
                <p className="text-xs text-gray-500">Connect your messaging platforms.</p>
              </div>
            </div>
            
            <div className="space-y-8">
              {/* Twilio */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Smartphone className="w-4 h-4 text-indigo-500"/> WhatsApp / SMS (Twilio)
                </div>
                <div className="p-5 bg-[#08090F] rounded-xl border border-white/5 space-y-4">
                   <Input 
                     label="Account SID" 
                     placeholder="ACxxxxxxxx..." 
                     value={formData.integrations.twilioAccountSid}
                     onChange={(e) => handleChange('integrations', 'twilioAccountSid', e.target.value)}
                     error={fieldErrors['integrations.twilioAccountSid']}
                   />
                   <div className="grid md:grid-cols-2 gap-4">
                      <Input 
                        label="Auth Token" 
                        type="password"
                        placeholder="••••••••" 
                        value={formData.integrations.twilioAuthToken}
                        onChange={(e) => handleChange('integrations', 'twilioAuthToken', e.target.value)}
                        error={fieldErrors['integrations.twilioAuthToken']}
                      />
                      <Input 
                        label="From Number" 
                        placeholder="+1 555 000 0000" 
                        value={formData.integrations.twilioPhoneNumber}
                        onChange={(e) => handleChange('integrations', 'twilioPhoneNumber', e.target.value)}
                        error={fieldErrors['integrations.twilioPhoneNumber']}
                      />
                   </div>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Mail className="w-4 h-4 text-orange-500"/> Email Configuration
                </div>
                <div className="p-5 bg-[#08090F] rounded-xl border border-white/5 space-y-4">
                   <div className="grid md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <Input 
                          label="SMTP Host" 
                          placeholder="smtp.gmail.com" 
                          value={formData.integrations.smtpHost}
                          onChange={(e) => handleChange('integrations', 'smtpHost', e.target.value)}
                          error={fieldErrors['integrations.smtpHost']}
                        />
                      </div>
                      <Input 
                        label="Port" 
                        placeholder="587" 
                        value={formData.integrations.smtpPort}
                        onChange={(e) => handleChange('integrations', 'smtpPort', e.target.value)}
                        error={fieldErrors['integrations.smtpPort']}
                      />
                   </div>
                   <div className="grid md:grid-cols-2 gap-4">
                      <Input 
                        label="Username" 
                        placeholder="email@domain.com" 
                        value={formData.integrations.smtpUser}
                        onChange={(e) => handleChange('integrations', 'smtpUser', e.target.value)}
                        error={fieldErrors['integrations.smtpUser']}
                      />
                      <Input 
                        label="Password" 
                        type="password"
                        placeholder="••••••••" 
                        value={formData.integrations.smtpPass}
                        onChange={(e) => handleChange('integrations', 'smtpPass', e.target.value)}
                        error={fieldErrors['integrations.smtpPass']}
                      />
                   </div>
                </div>
              </div>
              
              {/* Telegram */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Send className="w-4 h-4 text-blue-500"/> Telegram Bot
                </div>
                <div className="p-5 bg-[#08090F] rounded-xl border border-white/5">
                   <Input 
                     label="Bot Token" 
                     type="password"
                     placeholder="123456:ABC-DEF..." 
                     value={formData.integrations.telegramBotToken}
                     onChange={(e) => handleChange('integrations', 'telegramBotToken', e.target.value)}
                     error={fieldErrors['integrations.telegramBotToken']}
                   />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* --- RIGHT COLUMN (Profile & Security) --- */}
        <div className="space-y-6">
          
          <Card className="h-full bg-[#0F111A] border-white/5">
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
                <Input 
                  label="Full Name" 
                  value={formData.profile.fullName}
                  onChange={(e) => handleChange('profile', 'fullName', e.target.value)}
                  error={fieldErrors['profile.fullName']}
                  required
                />
                <Input 
                  label="Job Title" 
                  placeholder="e.g. Sales Manager"
                  value={formData.profile.jobTitle}
                  onChange={(e) => handleChange('profile', 'jobTitle', e.target.value)}
                  error={fieldErrors['profile.jobTitle']}
                />
              </div>

              {/* Contact Info */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  Contact Information
                </div>
                <Input 
                  label="Work Email" 
                  value={formData.profile.email}
                  onChange={(e) => handleChange('profile', 'email', e.target.value)}
                  error={fieldErrors['profile.email']}
                  required
                />
                <Input 
                  label="Phone Number" 
                  placeholder="+1 (555) 000-0000"
                  value={formData.profile.phoneNumber}
                  onChange={(e) => handleChange('profile', 'phoneNumber', e.target.value)}
                  error={fieldErrors['profile.phoneNumber']}
                />
              </div>

              {/* Organization Info */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 mb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  Organization
                </div>
                <Input 
                  label="Company Name" 
                  placeholder="Acme Corp"
                  value={formData.profile.companyName}
                  onChange={(e) => handleChange('profile', 'companyName', e.target.value)}
                  error={fieldErrors['profile.companyName']}
                  required
                />
                <Input 
                  label="Website" 
                  placeholder="https://acme.com"
                  value={formData.profile.website}
                  onChange={(e) => handleChange('profile', 'website', e.target.value)}
                  error={fieldErrors['profile.website']}
                />
                 <Input 
                  label="Location / HQ" 
                  placeholder="New York, USA"
                  value={formData.profile.location}
                  onChange={(e) => handleChange('profile', 'location', e.target.value)}
                  error={fieldErrors['profile.location']}
                />
              </div>
            </div>
          </Card>

          {/* --- SECURITY CARD (Change Password) --- */}
          <Card className="border-red-500/20 bg-red-900/10">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-red-500/10">
              <div className="p-2 bg-red-500/10 rounded-lg"><ShieldAlert className="w-5 h-5 text-red-400" /></div>
              <div>
                <h3 className="text-lg font-bold text-white">Security</h3>
                <p className="text-xs text-red-400/70">Update your login credentials.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <Input 
                label="Current Password" 
                type="password" 
                placeholder="••••••••"
                value={passwords.current}
                onChange={e => setPasswords({...passwords, current: e.target.value})}
                required
              />
              <Input 
                label="New Password" 
                type="password" 
                placeholder="••••••••"
                value={passwords.new}
                onChange={e => setPasswords({...passwords, new: e.target.value})}
                required
              />

              {/* Alert Message Displayed Inside Card */}
              {passwordMessage && (
                <div className={`text-sm p-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1 ${
                  passwordMessage.type === 'error' 
                    ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {passwordMessage.type === 'error' ? <XCircle className="w-4 h-4"/> : <ThumbsUp className="w-4 h-4"/>}
                  {passwordMessage.text}
                </div>
              )}

              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 w-full md:w-auto"
                  disabled={passwordLoading}
                >
                  {passwordLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                </Button>
              </div>
            </form>
          </Card>

        </div>
      </div>
      
      {/* Mobile Save Button (Main Form) */}
      <div className="fixed bottom-6 right-6 md:hidden z-50">
        <Button onClick={handleSave} disabled={saving} className="rounded-full w-14 h-14 !p-0 flex items-center justify-center shadow-2xl shadow-indigo-500/50">
           {saving ? <Loader2 className="w-6 h-6 animate-spin"/> : <Save className="w-6 h-6" />}
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;