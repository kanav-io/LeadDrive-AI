import React, { useState, useEffect } from 'react';
import { 
  Save, Building2, Zap, Loader2, AlertCircle, 
  ThumbsUp, XCircle, DollarSign, ShieldAlert, BookOpen
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { extractValidationErrors } from '../../utils/formUtils';
import { apiFetch } from '../../utils/api';

// --- HELPER: Background Blobs ---
const GradientBlob = ({ className }) => (
  <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#d946ef] ${className}`} />
);

// --- LOCAL TEXTAREA COMPONENT ---
const TextArea = ({ label, error, required, className = "", ...props }) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && (
      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">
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

const KnowledgeBasePage = ({ onUpdate }) => {
  // --- STATE ---
  const [isSyncing, setIsSyncing] = useState(true); // <--- New Sync State
  const [saving, setSaving] = useState(false);
  const [globalMessage, setGlobalMessage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    companyDetails: {
      companyName: '',
      industry: '',
      missionStatement: '',
      uniqueSellingPoint: '',
      website: '',
      contactEmail: '',
      contactPhone: '',
      operatingHours: '',
      targetAudience: '',
      brandTone: ''
    },
    productDetails: {
      productName: '',
      description: '',
      painPoints: '',
      keyFeatures: '',
      pricingModel: '',
      pricingTiers: '',
      activeOffers: '',
      competitors: '',
      objections: '',
      guaranteePolicy: '',
      caseStudies: ''
    }
  });

  // Load Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await apiFetch('/api/client/knowledgebase', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({
            companyDetails: { ...prev.companyDetails, ...data.companyDetails },
            productDetails: { ...prev.productDetails, ...data.productDetails }
          }));
        }
      } catch (error) {
        console.error("Failed to load knowledge base:", error);
      } finally {
        // Wait for smooth sync transition
        setTimeout(() => setIsSyncing(false), 800);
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
    setFieldErrors({}); 

    try {
      const token = localStorage.getItem('token');
      const response = await apiFetch('/api/client/knowledgebase', {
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

      setFormData(prev => ({
        companyDetails: { ...prev.companyDetails, ...data.companyDetails },
        productDetails: { ...prev.productDetails, ...data.productDetails }
      }));
      setGlobalMessage({ type: 'success', text: 'Knowledge base updated successfully!' });
      
      if (onUpdate) {
        await onUpdate();
      }

      setTimeout(() => setGlobalMessage(null), 3000);

    } catch (error) {
      setGlobalMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // --- SYNCING SCREEN (With Open Book Icon) ---
  if (isSyncing) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white">
        <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
           <BookOpen className="w-12 h-12 text-white/20" />
           <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing Knowledge Base...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 relative">
      
      {/* --- SILKY ANIMATION STYLES --- */}
      <style>{`
        @keyframes silkyRise {
          0% { opacity: 0; transform: translateY(30px) scale(0.99); filter: blur(4px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-silky { animation: silkyRise 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
        .delay-100 { animation-delay: 0.2s; }
      `}</style>

      <GradientBlob className="w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-silky">
        <div>
          <h2 className="text-2xl font-bold text-white">Knowledge Base</h2>
          <p className="text-gray-400 text-sm">Configure the brain of your AI agent with deep context.</p>
        </div>
        
        <div className="hidden md:flex items-center gap-4">
          {globalMessage && (
             <div className={`text-sm px-3 py-1.5 rounded-lg flex items-center gap-2 ${globalMessage.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
               {globalMessage.type === 'error' ? <XCircle className="w-4 h-4"/> : <ThumbsUp className="w-4 h-4"/>}
               {globalMessage.text}
             </div>
          )}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6 animate-silky delay-100">
        
        {/* --- CARD 1: COMPANY DETAILS --- */}
        <Card className="h-full bg-[#0F111A] border-white/5">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20"><Building2 className="w-5 h-5 text-indigo-400" /></div>
            <div><h3 className="text-lg font-bold text-white">Company Profile</h3><p className="text-xs text-gray-500">Core identity and contact info.</p></div>
          </div>
          
          <div className="space-y-5">
            {/* Required Fields */}
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Company Name" 
                value={formData.companyDetails.companyName}
                onChange={(e) => handleChange('companyDetails', 'companyName', e.target.value)}
                error={fieldErrors['companyDetails.companyName']}
                required
              />
              <Input 
                label="Industry / Niche" 
                value={formData.companyDetails.industry}
                onChange={(e) => handleChange('companyDetails', 'industry', e.target.value)}
                error={fieldErrors['companyDetails.industry']}
                required
              />
            </div>

            {/* Operational Info */}
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Website" 
                placeholder="https://..."
                value={formData.companyDetails.website}
                onChange={(e) => handleChange('companyDetails', 'website', e.target.value)}
                error={fieldErrors['companyDetails.website']}
              />
              <Input 
                label="Operating Hours" 
                placeholder="9am - 5pm EST"
                value={formData.companyDetails.operatingHours}
                onChange={(e) => handleChange('companyDetails', 'operatingHours', e.target.value)}
                error={fieldErrors['companyDetails.operatingHours']}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Support Email" 
                value={formData.companyDetails.contactEmail}
                onChange={(e) => handleChange('companyDetails', 'contactEmail', e.target.value)}
                error={fieldErrors['companyDetails.contactEmail']}
              />
              <Input 
                label="Support Phone" 
                value={formData.companyDetails.contactPhone}
                onChange={(e) => handleChange('companyDetails', 'contactPhone', e.target.value)}
                error={fieldErrors['companyDetails.contactPhone']}
              />
            </div>

            {/* Strategic TextAreas */}
            <TextArea 
              label="Mission Statement" 
              placeholder="What do you do?"
              value={formData.companyDetails.missionStatement}
              onChange={(e) => handleChange('companyDetails', 'missionStatement', e.target.value)}
              error={fieldErrors['companyDetails.missionStatement']}
              required
            />
            <TextArea 
              label="Unique Selling Point (USP)" 
              placeholder="Why are you better than others?"
              value={formData.companyDetails.uniqueSellingPoint}
              onChange={(e) => handleChange('companyDetails', 'uniqueSellingPoint', e.target.value)}
              error={fieldErrors['companyDetails.uniqueSellingPoint']}
              required
            />

            {/* Branding */}
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Target Audience" 
                value={formData.companyDetails.targetAudience}
                onChange={(e) => handleChange('companyDetails', 'targetAudience', e.target.value)}
                error={fieldErrors['companyDetails.targetAudience']}
                required
              />
              <Input 
                label="Brand Tone" 
                value={formData.companyDetails.brandTone}
                onChange={(e) => handleChange('companyDetails', 'brandTone', e.target.value)}
                error={fieldErrors['companyDetails.brandTone']}
              />
            </div>
          </div>
        </Card>

        {/* --- CARD 2: PRODUCT DETAILS --- */}
        <Card className="h-full bg-[#0F111A] border-white/5">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
            <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20"><Zap className="w-5 h-5 text-purple-400" /></div>
            <div><h3 className="text-lg font-bold text-white">Product Knowledge</h3><p className="text-xs text-gray-500">What is the agent selling?</p></div>
          </div>

          <div className="space-y-5">
            {/* Required Fields */}
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Product Name" 
                value={formData.productDetails.productName}
                onChange={(e) => handleChange('productDetails', 'productName', e.target.value)}
                error={fieldErrors['productDetails.productName']}
                required
              />
              <Input 
                label="Pricing Model" 
                placeholder="e.g. SaaS, One-time"
                value={formData.productDetails.pricingModel}
                onChange={(e) => handleChange('productDetails', 'pricingModel', e.target.value)}
                error={fieldErrors['productDetails.pricingModel']}
                required
              />
            </div>
            
            <TextArea 
              label="Elevator Pitch (Description)" 
              placeholder="Short summary of the product..."
              value={formData.productDetails.description}
              onChange={(e) => handleChange('productDetails', 'description', e.target.value)}
              error={fieldErrors['productDetails.description']}
              required
            />

            <div className="grid grid-cols-2 gap-4">
               <TextArea 
                label="Key Features" 
                value={formData.productDetails.keyFeatures}
                onChange={(e) => handleChange('productDetails', 'keyFeatures', e.target.value)}
                error={fieldErrors['productDetails.keyFeatures']}
                required
              />
              <TextArea 
                label="Pain Points Solved" 
                value={formData.productDetails.painPoints}
                onChange={(e) => handleChange('productDetails', 'painPoints', e.target.value)}
                error={fieldErrors['productDetails.painPoints']}
                required
              />
            </div>

            {/* Pricing Specifics */}
            <div className="bg-[#08090F] p-4 rounded-xl border border-white/5 space-y-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-3 h-3" /> Pricing Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <TextArea 
                    label="Pricing Tiers" 
                    placeholder="Basic: $10, Pro: $20"
                    value={formData.productDetails.pricingTiers}
                    onChange={(e) => handleChange('productDetails', 'pricingTiers', e.target.value)}
                    error={fieldErrors['productDetails.pricingTiers']}
                  />
                   <TextArea 
                    label="Active Offers" 
                    placeholder="e.g. 20% off annual"
                    value={formData.productDetails.activeOffers}
                    onChange={(e) => handleChange('productDetails', 'activeOffers', e.target.value)}
                    error={fieldErrors['productDetails.activeOffers']}
                  />
                </div>
            </div>

            {/* Trust & Objections */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 text-amber-500">
                <ShieldAlert className="w-4 h-4" />
                <span className="text-sm font-medium">Objection Handling & Trust</span>
              </div>
              
              <TextArea 
                label="Common Objections" 
                placeholder="Q: Too expensive? A: We save time..."
                value={formData.productDetails.objections}
                onChange={(e) => handleChange('productDetails', 'objections', e.target.value)}
                error={fieldErrors['productDetails.objections']}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Competitors" 
                  value={formData.productDetails.competitors}
                  onChange={(e) => handleChange('productDetails', 'competitors', e.target.value)}
                  error={fieldErrors['productDetails.competitors']}
                />
                <Input 
                  label="Guarantee / Policy" 
                  placeholder="e.g. 30-day refund"
                  value={formData.productDetails.guaranteePolicy}
                  onChange={(e) => handleChange('productDetails', 'guaranteePolicy', e.target.value)}
                  error={fieldErrors['productDetails.guaranteePolicy']}
                />
              </div>

              <TextArea 
                label="Case Studies" 
                placeholder="Links or summaries of success stories"
                value={formData.productDetails.caseStudies}
                onChange={(e) => handleChange('productDetails', 'caseStudies', e.target.value)}
                error={fieldErrors['productDetails.caseStudies']}
              />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Mobile Save Button */}
      <div className="fixed bottom-6 right-6 md:hidden z-50">
        <Button onClick={handleSave} disabled={saving} className="shadow-2xl shadow-indigo-500/50 rounded-full w-14 h-14 !p-0 flex items-center justify-center">
          {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
        </Button>
      </div>
    </div>
  );
};

export default KnowledgeBasePage;