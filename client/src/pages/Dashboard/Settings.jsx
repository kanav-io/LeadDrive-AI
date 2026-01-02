import React, { useState, useEffect } from 'react';
import {
  Save, User, Shield, Sparkles, Loader2, UserCircle,
  Brain, ShieldAlert, CheckCircle2, AlertCircle, XCircle,
  Settings as SettingsIcon
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { apiFetch } from '../../utils/api';

// --- HELPER: Background Blobs ---
const GradientBlob = ({ className }) => (
  <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#d946ef] ${className}`} />
);

const SettingsPage = ({ onProfileUpdate }) => {
  const [activeTab, setActiveTab] = useState('persona');
  const [isSyncing, setIsSyncing] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // LOGIC KEPT: Original full data structure preserved
  const [formData, setFormData] = useState({
    agentConfig: {
      botName: '',
      tone: 'Professional',
      creativity: 3,
      typingDelay: 2,
      language: 'English (US)',
      defaultGreeting: '',
      handoffTrigger: '',
      fallbackMessage: '',
    },
    profile: {
      fullName: '',
      email: '',
      phone: '',
      jobTitle: '',
      companyName: '',
      website: ''
    },
    security: {
      currentPassword: '',
      newPassword: ''
    }
  });

  const RequiredStar = () => (
    <span className="text-red-500 ml-1 text-[14px] leading-none select-none">*</span>
  );

  const FieldLabel = ({ children, required }) => (
    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">
      {children} {required && <RequiredStar />}
    </label>
  );

  // LOGIC KEPT: Original Fetch logic
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await apiFetch('/api/client/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({
            ...prev,
            agentConfig: { ...prev.agentConfig, ...(data.agentConfig || {}) },
            profile: { ...prev.profile, ...(data.profile || {}) }
          }));
        }
      } catch (err) { console.error("Load error:", err); }
      finally {
        setTimeout(() => setIsSyncing(false), 800);
      }
    };
    fetchSettings();
  }, []);

  // LOGIC KEPT: Original Change handler with error clearing
  const handleChange = (section, field, value) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    const errorKey = `${section}.${field}`;
    if (fieldErrors[errorKey]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
    if (Object.keys(fieldErrors).length <= 1) {
      setErrorMessage(false);
    }
  };

  // --- UPDATED SAVE LOGIC ---
  const handleSave = async (tab) => {
    setSaving(true);
    setFieldErrors({});
    setErrorMessage(false);
    setSuccessMessage(false);

    const isSecurity = tab === 'security';
    const endpoint = isSecurity ? '/api/client/settings/password' : '/api/client/settings';
    const method = isSecurity ? 'POST' : 'PUT';

    // 1. CHANGE HERE: Filter email out of profile payload
    let payload = {};
    if (tab === 'persona') {
      payload = { agentConfig: formData.agentConfig };
    } else if (tab === 'admin') {
      // Destructure email out, keep the rest
      const { email, ...profileWithoutEmail } = formData.profile;
      payload = { profile: profileWithoutEmail };
    } else {
      payload = { security: formData.security };
    }

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch(endpoint, {
        method,
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(true);
        if (onProfileUpdate) onProfileUpdate();
        if (isSecurity) setFormData(prev => ({ ...prev, security: { currentPassword: '', newPassword: '' } }));
        setTimeout(() => setSuccessMessage(false), 3000);
      } else {
        setErrorMessage(true);
        if (response.status === 400 && data.details) {
          const errors = {};
          Object.keys(data.details).forEach(section => {
            Object.keys(data.details[section]).forEach(field => {
              if (data.details[section][field]._errors) errors[`${section}.${field}`] = data.details[section][field]._errors[0];
            });
          });
          setFieldErrors(errors);
        }
      }
    } catch (err) { setErrorMessage(true); }
    finally { setSaving(false); }
  };

  if (isSyncing) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white">
        <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <SettingsIcon className="w-12 h-12 text-white/20" />
          <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing Settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white px-6 pt-4 pb-20 relative overflow-hidden">
      {/* UI REFINEMENT: Anti-blink animation styles */}
      <style>{`
        .tab-fade-in {
          animation: fadeIn 0.3s ease-in-out forwards;
          will-change: opacity;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />

      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
            <p className="text-gray-500 text-sm mt-0.5">Configure AI behavior and admin credentials.</p>
          </div>
          <div className="flex items-center gap-4">
            {successMessage && <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">Changes Saved</span>}
            {activeTab !== 'security' && (
              <Button onClick={() => handleSave(activeTab)} disabled={saving} className="bg-white text-black hover:bg-gray-200 px-6 font-bold transition-all">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} Save Changes
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-2">
            {[
              { id: 'persona', icon: Brain, label: 'Agent Persona' },
              { id: 'admin', icon: UserCircle, label: 'Admin Profile' },
              { id: 'security', icon: Shield, label: 'Security' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setErrorMessage(false); setFieldErrors({}); setSuccessMessage(false); }}
                className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all text-[11px] font-bold uppercase tracking-widest
                ${activeTab === tab.id ? 'bg-indigo-600/10 border border-indigo-500/20 text-indigo-400' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent'}`}
              >
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </aside>

          {/* UI REFINEMENT: min-h and key prevent the blinking layout jump */}
          <main className="lg:col-span-9 min-h-[500px] relative">
            <div key={activeTab} className="tab-fade-in">
              {activeTab === 'persona' && (
                <Card className="bg-[#0A0A0B] border-white/5 p-8 space-y-10 shadow-2xl">
                  <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-lg font-bold">Master Agent Configuration</h3>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <Input label={<FieldLabel required>Bot Name</FieldLabel>} placeholder="e.g. Alex" value={formData.agentConfig.botName} onChange={(e) => handleChange('agentConfig', 'botName', e.target.value)} error={fieldErrors['agentConfig.botName']} />
                    <div className="space-y-2">
                      <FieldLabel required>Behavior Tone</FieldLabel>
                      <select value={formData.agentConfig.tone} onChange={(e) => handleChange('agentConfig', 'tone', e.target.value)} className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-indigo-500 outline-none transition-all">
                        <option value="Professional">Professional</option><option value="Casual">Casual</option><option value="Sales Aggressive">Sales Aggressive</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <FieldLabel required>Native Language</FieldLabel>
                      <select value={formData.agentConfig.language} onChange={(e) => handleChange('agentConfig', 'language', e.target.value)} className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-indigo-500 outline-none transition-all">
                        <option value="English (US)">English (US)</option><option value="Hindi">Hindi</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <FieldLabel required>Default Greetings</FieldLabel>
                      <textarea placeholder="e.g. Hi!..." value={formData.agentConfig.defaultGreeting} onChange={(e) => handleChange('agentConfig', 'defaultGreeting', e.target.value)} className={`w-full bg-black border rounded-2xl p-4 text-sm text-gray-300 outline-none min-h-[140px] transition-all focus:border-indigo-500 ${fieldErrors['agentConfig.defaultGreeting'] ? 'border-red-500/50' : 'border-white/10'}`} />
                      {fieldErrors['agentConfig.defaultGreeting'] && <p className="text-[10px] text-red-400 flex items-center gap-1 ml-1 mt-1 font-medium"><AlertCircle size={12} /> {fieldErrors['agentConfig.defaultGreeting']}</p>}
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <FieldLabel>Handoff Triggers</FieldLabel>
                        <textarea
                          placeholder="e.g. speak to a human..."
                          value={formData.agentConfig.handoffTrigger}
                          onChange={(e) => handleChange('agentConfig', 'handoffTrigger', e.target.value)}
                          className="w-full bg-black border border-white/10 rounded-2xl p-4 text-sm text-gray-300 outline-none focus:border-purple-500 min-h-[100px]"
                        />
                      </div>
                      <div className="space-y-2">
                        <FieldLabel required>Fallback Message</FieldLabel>
                        <textarea
                          placeholder="e.g. I'm sorry, I didn't get that..."
                          value={formData.agentConfig.fallbackMessage}
                          onChange={(e) => handleChange('agentConfig', 'fallbackMessage', e.target.value)}
                          className={`w-full bg-black border rounded-2xl p-4 text-sm text-gray-300 outline-none min-h-[100px] focus:border-purple-500 ${fieldErrors['agentConfig.fallbackMessage'] ? 'border-red-500/50' : 'border-white/10'}`}
                        />
                        {fieldErrors['agentConfig.fallbackMessage'] && <p className="text-[10px] text-red-400 flex items-center gap-1 ml-1 mt-1 font-medium"><AlertCircle size={12} /> {fieldErrors['agentConfig.fallbackMessage']}</p>}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {activeTab === 'admin' && (
                <Card className="bg-[#0A0A0B] border-white/5 p-8 space-y-8">
                  <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                    <UserCircle className="text-indigo-400" />
                    <h3 className="text-lg font-bold">Admin Profile</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                    <Input label={<FieldLabel required>Full Identity</FieldLabel>} placeholder="e.g. Alex Rivera" value={formData.profile.fullName} onChange={(e) => handleChange('profile', 'fullName', e.target.value)} error={fieldErrors['profile.fullName']} />
                    
                    {/* 2. CHANGE HERE: Display-Only Email Field */}
                    <div className="space-y-2">
                      <FieldLabel>Personal Email (Locked)</FieldLabel>
                      <div className="w-full bg-[#12141a] border border-white/5 rounded-xl py-3.5 px-4 text-sm text-gray-500 font-medium cursor-not-allowed select-none">
                        {formData.profile.email || 'Loading...'}
                      </div>
                    </div>
                    {/* End Email Change */}

                    <Input label={<FieldLabel>Job Title</FieldLabel>} placeholder="e.g. Founder & CEO" value={formData.profile.jobTitle} onChange={(e) => handleChange('profile', 'jobTitle', e.target.value)} />
                    <Input label={<FieldLabel>Phone Number</FieldLabel>} placeholder="e.g. +1 555-0123" value={formData.profile.phone} onChange={(e) => handleChange('profile', 'phone', e.target.value)} />
                    <Input label={<FieldLabel required>Organization</FieldLabel>} placeholder="e.g. TechFlow" value={formData.profile.companyName} onChange={(e) => handleChange('profile', 'companyName', e.target.value)} error={fieldErrors['profile.companyName']} />
                    <Input label={<FieldLabel>Website</FieldLabel>} placeholder="https://techflow.ai" value={formData.profile.website} onChange={(e) => handleChange('profile', 'website', e.target.value)} error={fieldErrors['profile.website']} />
                  </div>
                </Card>
              )}

              {activeTab === 'security' && (
                <Card className="bg-[#0A0A0B] border-white/5 p-8 max-w-xl">
                  {/* UI REFINEMENT: No italics, professional title */}
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-3 text-white">
                    <ShieldAlert className="w-5 h-5 text-red-500" /> Authentication Control
                  </h3>
                  <div className="space-y-6">
                    <Input label={<FieldLabel required>Current Password</FieldLabel>} type="password" placeholder="••••••••" value={formData.security.currentPassword} onChange={(e) => handleChange('security', 'currentPassword', e.target.value)} error={fieldErrors['security.currentPassword']} />
                    <Input label={<FieldLabel required>New Password</FieldLabel>} type="password" placeholder="••••••••" value={formData.security.newPassword} onChange={(e) => handleChange('security', 'newPassword', e.target.value)} error={fieldErrors['security.newPassword']} />
                    <Button onClick={() => handleSave('security')} disabled={saving} className="bg-red-500/10 hover:bg-red-500 text-red-400 border border-red-500/20 w-full py-6 font-bold uppercase tracking-widest text-[10px] transition-all">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield size={16} className="mr-2" />} Update Password
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;