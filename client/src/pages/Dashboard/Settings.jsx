import React, { useState, useEffect } from 'react';
import { 
  Save, User, Shield, Sparkles, Loader2, UserCircle, 
  Brain, ShieldAlert, CheckCircle2, AlertCircle, XCircle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { apiFetch } from '../../utils/api';

const SettingsPage = ({ onProfileUpdate }) => {
  const [activeTab, setActiveTab] = useState('persona');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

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

  // Standardized Required Star - Exact same size and color everywhere
  const RequiredStar = () => (
    <span className="text-red-500 ml-1 text-[14px] leading-none select-none">*</span>
  );

  // Standardized Field Header Style
  const FieldLabel = ({ children, required }) => (
    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 ml-1">
      {children} {required && <RequiredStar />}
    </label>
  );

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
      finally { setLoading(false); }
    };
    fetchSettings();
  }, []);

  const handleChange = (section, field, value) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    const errorKey = `${section}.${field}`;
    if (fieldErrors[errorKey]) {
      const newErrors = { ...fieldErrors };
      delete newErrors[errorKey];
      setFieldErrors(newErrors);
    }
    if (errorMessage) setErrorMessage(false);
  };

  const handleSave = async (tab) => {
    setSaving(true);
    setFieldErrors({});
    setErrorMessage(false);
    setSuccessMessage(false);
    
    const isSecurity = tab === 'security';
    const endpoint = isSecurity ? '/api/client/settings/password' : '/api/client/settings';
    const method = isSecurity ? 'POST' : 'PUT';
    const payload = tab === 'persona' ? { agentConfig: formData.agentConfig } : tab === 'admin' ? { profile: formData.profile } : { security: formData.security };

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

  if (loading) return <div className="flex h-screen items-center justify-center bg-black text-white"><Loader2 className="w-8 h-8 animate-spin text-purple-500" /></div>;

  return (
    <div className="min-h-screen bg-black text-white px-6 pt-4 pb-20">
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* COMPACT HEADER */}
        <div className="flex justify-between items-center border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
            <p className="text-gray-500 text-sm mt-0.5">Configure AI behavior and admin credentials.</p>
          </div>
          <div className="flex items-center gap-4">
            {successMessage && (
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2 animate-in slide-in-from-right-2">
                <CheckCircle2 className="w-4 h-4"/> Changes Synced
              </span>
            )}
            {errorMessage && (
              <span className="text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2 animate-in slide-in-from-right-2 animate-pulse">
                <XCircle className="w-4 h-4"/> Resolve Errors
              </span>
            )}
            
            {activeTab !== 'security' && (
              <Button onClick={() => handleSave(activeTab)} disabled={saving} className="bg-white text-black hover:bg-gray-200 px-6 font-bold shadow-lg shadow-white/5 transition-all">
                {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4" />} Save Changes
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* SIDEBAR */}
          <aside className="lg:col-span-3 space-y-2">
            {[
              { id: 'persona', icon: Brain, label: 'Agent Persona' },
              { id: 'admin', icon: UserCircle, label: 'Admin Profile' },
              { id: 'security', icon: Shield, label: 'Security' }
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all text-[11px] font-bold uppercase tracking-widest
                  ${activeTab === tab.id ? 'bg-purple-600/10 border border-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}`}>
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </aside>

          {/* CONTENT */}
          <main className="lg:col-span-9">
            
            {/* AGENT PERSONA TAB */}
            {activeTab === 'persona' && (
              <Card className="bg-[#0A0A0B] border-white/5 p-8 space-y-10 animate-in slide-in-from-right-4">
                <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                  <Sparkles className="w-5 h-5 text-purple-400"/>
                  <h3 className="text-lg font-bold">Master Agent Configuration</h3>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <Input 
                    label={<FieldLabel required>Bot Name</FieldLabel>} 
                    placeholder="e.g. Alex" 
                    value={formData.agentConfig.botName} 
                    onChange={(e) => handleChange('agentConfig', 'botName', e.target.value)} 
                    error={fieldErrors['agentConfig.botName']} 
                  />
                  <div>
                    <FieldLabel required>Behavior Tone</FieldLabel>
                    <select value={formData.agentConfig.tone} onChange={(e) => handleChange('agentConfig', 'tone', e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-purple-500 outline-none transition-all">
                      <option value="Professional">Professional</option><option value="Casual">Casual</option><option value="Sales Aggressive">Sales Aggressive</option>
                    </select>
                  </div>
                  <div>
                    <FieldLabel required>Native Language</FieldLabel>
                    <select value={formData.agentConfig.language} onChange={(e) => handleChange('agentConfig', 'language', e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-xl p-3 text-sm text-white focus:border-purple-500 outline-none transition-all">
                      <option value="English (US)">English (US)</option><option value="Hindi">Hindi</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <FieldLabel required>Default Greetings</FieldLabel>
                    <textarea 
                      placeholder="e.g. Hi! I'm your AI sales assistant..." 
                      value={formData.agentConfig.defaultGreeting}
                      onChange={(e) => handleChange('agentConfig', 'defaultGreeting', e.target.value)}
                      className={`w-full bg-black border rounded-2xl p-4 text-sm text-gray-300 outline-none min-h-[140px] transition-all focus:border-purple-500 ${fieldErrors['agentConfig.defaultGreeting'] ? 'border-red-500/50' : 'border-white/10'}`}
                    />
                    {fieldErrors['agentConfig.defaultGreeting'] && <p className="text-[10px] text-red-400 flex items-center gap-1 ml-1 mt-1 font-medium"><AlertCircle size={12}/> {fieldErrors['agentConfig.defaultGreeting']}</p>}
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <FieldLabel>Handoff Triggers</FieldLabel>
                      <textarea placeholder="e.g. speak to a human..." value={formData.agentConfig.handoffTrigger} onChange={(e) => handleChange('agentConfig', 'handoffTrigger', e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-2xl p-4 text-xs text-gray-400 outline-none focus:border-purple-500 min-h-[100px]" />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel required>Fallback Message</FieldLabel>
                      <textarea placeholder="e.g. I'm sorry, I didn't get that..." value={formData.agentConfig.fallbackMessage} onChange={(e) => handleChange('agentConfig', 'fallbackMessage', e.target.value)}
                        className={`w-full bg-black border rounded-2xl p-4 text-xs text-gray-400 outline-none min-h-[100px] focus:border-purple-500 ${fieldErrors['agentConfig.fallbackMessage'] ? 'border-red-500/50' : 'border-white/10'}`} />
                      {fieldErrors['agentConfig.fallbackMessage'] && <p className="text-[10px] text-red-400 flex items-center gap-1 ml-1 mt-1 font-medium"><AlertCircle size={12}/> {fieldErrors['agentConfig.fallbackMessage']}</p>}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* ADMIN PROFILE TAB */}
            {activeTab === 'admin' && (
              <Card className="bg-[#0A0A0B] border-white/5 p-8 space-y-8 animate-in slide-in-from-right-4">
                <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                  <UserCircle className="text-purple-400" />
                  <h3 className="text-lg font-bold">Admin Profile</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                  <Input label={<FieldLabel required>Full Identity</FieldLabel>} placeholder="e.g. Alex Rivera" value={formData.profile.fullName} onChange={(e) => handleChange('profile', 'fullName', e.target.value)} error={fieldErrors['profile.fullName']} />
                  <Input label={<FieldLabel required>Personal Email</FieldLabel>} placeholder="alex@company.com" value={formData.profile.email} onChange={(e) => handleChange('profile', 'email', e.target.value)} error={fieldErrors['profile.email']} />
                  <Input label={<FieldLabel>Job Title</FieldLabel>} placeholder="e.g. Founder & CEO" value={formData.profile.jobTitle} onChange={(e) => handleChange('profile', 'jobTitle', e.target.value)} />
                  <Input label={<FieldLabel>Phone Number</FieldLabel>} placeholder="e.g. +1 555-0123" value={formData.profile.phone} onChange={(e) => handleChange('profile', 'phone', e.target.value)} />
                  <Input label={<FieldLabel required>Organization</FieldLabel>} placeholder="e.g. TechFlow Solutions" value={formData.profile.companyName} onChange={(e) => handleChange('profile', 'companyName', e.target.value)} error={fieldErrors['profile.companyName']} />
                  <Input label={<FieldLabel>Website</FieldLabel>} placeholder="https://techflow.ai" value={formData.profile.website} onChange={(e) => handleChange('profile', 'website', e.target.value)} error={fieldErrors['profile.website']} />
                </div>
              </Card>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <Card className="bg-[#0A0A0B] border-white/5 p-8 max-w-xl animate-in slide-in-from-right-4">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-3 italic"><ShieldAlert className="w-5 h-5 text-red-500" /> Security Override</h3>
                <div className="space-y-6">
                  <Input label={<FieldLabel required>Current Password</FieldLabel>} type="password" placeholder="••••••••" value={formData.security.currentPassword} onChange={(e) => handleChange('security', 'currentPassword', e.target.value)} error={fieldErrors['security.currentPassword']} />
                  <Input label={<FieldLabel required>New Password</FieldLabel>} type="password" placeholder="••••••••" value={formData.security.newPassword} onChange={(e) => handleChange('security', 'newPassword', e.target.value)} error={fieldErrors['security.newPassword']} />
                  <Button onClick={() => handleSave('security')} disabled={saving} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 w-full py-6 font-black uppercase tracking-widest text-[10px] transition-all">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Shield size={16}/>} Change Password
                  </Button>
                </div>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;