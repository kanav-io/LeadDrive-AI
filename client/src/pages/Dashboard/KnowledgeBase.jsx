import React, { useState, useEffect } from 'react';
import { Globe, Zap, Save, Building2, Target, ShieldAlert, Loader2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import InputGroup from '../../components/ui/InputGroup';
import Button from '../../components/ui/Button';

const KnowledgeBasePage = () => {
  // 1. Loading & UI States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: '' }

  // 2. Form Data State (Mapped to your Backend JSON columns)
  const [formData, setFormData] = useState({
    companyDetails: {
      companyName: '',
      industry: '',
      missionStatement: '',
      targetAudience: '',
      brandTone: ''
    },
    productDetails: {
      productName: '',
      pricingModel: '',
      keyFeatures: '',
      competitors: '',
      objections: ''
    }
  });

  // 3. Fetch Data on Mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return; // Middleware or Router will usually handle redirect if missing

        const response = await fetch('/api/client/knowledgebase', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          // Merge fetched data with default state to avoid uncontrolled input warnings
          setFormData({
            companyDetails: { ...formData.companyDetails, ...(data.companyDetails || {}) },
            productDetails: { ...formData.productDetails, ...(data.productDetails || {}) }
          });
        }
      } catch (error) {
        console.error("Failed to load knowledge base:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 4. Input Handlers
  const handleCompanyChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      companyDetails: { ...prev.companyDetails, [field]: value }
    }));
  };

  const handleProductChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      productDetails: { ...prev.productDetails, [field]: value }
    }));
  };

  // 5. Save Handler
  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/client/knowledgebase', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Failed to save changes");

      const data = await response.json();
      setFormData(data); // Update state with server response
      
      setMessage({ type: 'success', text: 'Knowledge base updated successfully!' });
      setTimeout(() => setMessage(null), 3000);

    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving data. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 relative">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Knowledge Base</h2>
          <p className="text-gray-400 text-sm">Configure the brain of your AI agent with deep context.</p>
        </div>
        
        {/* Desktop Save Button */}
        <div className="hidden md:flex items-center gap-4">
          {message && (
             <span className={`text-sm ${message.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
               {message.text}
             </span>
          )}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        
        {/* 1. Company Context Box */}
        <Card className="h-full">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
              <Building2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Company Profile</h3>
              <p className="text-xs text-gray-500">Who is the agent representing?</p>
            </div>
          </div>
          
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <InputGroup 
                label="Company Name" 
                placeholder="e.g. AgentX"
                value={formData.companyDetails.companyName}
                onChange={(e) => handleCompanyChange('companyName', e.target.value)}
              />
              <InputGroup 
                label="Industry / Niche" 
                placeholder="e.g. Fintech"
                value={formData.companyDetails.industry}
                onChange={(e) => handleCompanyChange('industry', e.target.value)}
              />
            </div>

            <InputGroup 
              label="Mission Statement & USP" 
              multiline 
              placeholder="What do you do and why are you different?"
              value={formData.companyDetails.missionStatement}
              onChange={(e) => handleCompanyChange('missionStatement', e.target.value)}
            />

            <InputGroup 
              label="Target Audience (ICP)" 
              placeholder="e.g. CTOs of Series A startups..."
              value={formData.companyDetails.targetAudience}
              onChange={(e) => handleCompanyChange('targetAudience', e.target.value)}
            />

            <InputGroup 
              label="Brand Tone & Voice" 
              placeholder="e.g. Professional, Empathetic, Witty"
              value={formData.companyDetails.brandTone}
              onChange={(e) => handleCompanyChange('brandTone', e.target.value)}
            />
          </div>
        </Card>

        {/* 2. Product Specifics Box */}
        <Card className="h-full">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
            <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <Zap className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Product Knowledge</h3>
              <p className="text-xs text-gray-500">What is the agent selling?</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <InputGroup 
                label="Product Name" 
                value={formData.productDetails.productName}
                onChange={(e) => handleProductChange('productName', e.target.value)}
              />
              <InputGroup 
                label="Pricing Model" 
                placeholder="e.g. Freemium, Enterprise License"
                value={formData.productDetails.pricingModel}
                onChange={(e) => handleProductChange('pricingModel', e.target.value)}
              />
            </div>

            <InputGroup 
              label="Key Features & Benefits" 
              multiline 
              placeholder="List the top 3-5 features..."
              value={formData.productDetails.keyFeatures}
              onChange={(e) => handleProductChange('keyFeatures', e.target.value)}
            />

            <InputGroup 
              label="Main Competitors" 
              placeholder="Who are we up against?"
              value={formData.productDetails.competitors}
              onChange={(e) => handleProductChange('competitors', e.target.value)}
            />

            <div className="pt-2">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-amber-500">Objection Handling</span>
              </div>
              <InputGroup 
                label="Common Objections & Rebuttals" 
                multiline 
                placeholder="Q: It's too expensive. A: We actually save you 40%..."
                value={formData.productDetails.objections}
                onChange={(e) => handleProductChange('objections', e.target.value)}
              />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Floating Mobile Save Button */}
      <div className="fixed bottom-6 right-6 md:hidden z-50">
        <Button 
          onClick={handleSave}
          disabled={saving}
          className="shadow-2xl shadow-indigo-500/50 rounded-full w-14 h-14 !p-0 flex items-center justify-center"
        >
          {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
        </Button>
      </div>
    </div>
  );
};

export default KnowledgeBasePage;