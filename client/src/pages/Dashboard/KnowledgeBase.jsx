import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Globe, Trash2,
  Settings2, FileUp, Mail, Phone,
  Link as LinkIcon, Building2,
  CheckCircle2, Loader2, UploadCloud,
  Info, AlertCircle, X, AlertTriangle, BookOpen, XCircle
} from 'lucide-react';
import Button from '../../components/ui/Button';
import InputGroup from '../../components/ui/InputGroup';
import { apiFetch } from '../../utils/api';

const GradientBlob = ({ className }) => (
  <div className={`absolute -z-10 filter blur-[100px] opacity-20 mix-blend-screen rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#d946ef] ${className}`} />
);

const KnowledgeBasePage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Notification States
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [pdfError, setPdfError] = useState(null);
  const [webError, setWebError] = useState(null);

  const [showWebModal, setShowWebModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); 

  const fileInputRef = useRef(null);

  const [pdfSlot, setPdfSlot] = useState({ status: 'empty', name: '', date: '' });
  const [urlSlot, setUrlSlot] = useState({ status: 'empty', name: '', date: '' });

  const [formData, setFormData] = useState({
    businessName: '',
    industry: '',
    supportEmail: '',
    supportPhone: '',
    redirectUrl: ''
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/knowledge', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(data.form || {});

        const pdfData = data.slots.find(s => s.type === 'pdf');
        const webData = data.slots.find(s => s.type === 'web');

        if (pdfData) {
          setPdfSlot({
            status: 'active',
            name: pdfData.name,
            date: new Date(pdfData.date).toLocaleDateString()
          });
        } else {
          setPdfSlot({ status: 'empty', name: '', date: '' });
        }

        if (webData) {
          setUrlSlot({
            status: 'active',
            name: webData.name,
            date: new Date(webData.date).toLocaleDateString()
          });
        } else {
          setUrlSlot({ status: 'empty', name: '', date: '' });
        }
      }
    } catch (error) {
      console.error("Failed to load knowledge base:", error);
    } finally {
      setTimeout(() => setIsLoading(false), 800);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Auto-Dismiss Notifications
  useEffect(() => {
    if (showSuccess || showError) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
        setShowError(false);
      }, 3000); // Disappears after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [showSuccess, showError]);

  const triggerSlotError = (type, message) => {
    if (type === 'pdf') {
        setPdfError(message);
        setTimeout(() => setPdfError(null), 4000); 
    } else {
        setWebError(message);
        setTimeout(() => setWebError(null), 4000);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setFieldErrors({});
    setShowSuccess(false);
    setShowError(false);

    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/knowledge', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        setShowSuccess(true);
      } else {
        // ALWAYS trigger error notification, even if it's just field validation
        setShowError(true); 
        
        if (res.status === 400 && data.details) {
          const errors = {};
          Object.keys(data.details).forEach(field => {
            if (data.details[field]._errors && data.details[field]._errors.length > 0) {
              errors[field] = data.details[field]._errors[0];
            }
          });
          setFieldErrors(errors);
        }
      }
    } catch (error) {
      console.error(error);
      setShowError(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    e.target.value = null;

    const MAX_SIZE = 20 * 1024 * 1024; 
    if (file.size > MAX_SIZE) {
        triggerSlotError('pdf', "File too large (Max 20MB)");
        return;
    }

    setPdfSlot({ ...pdfSlot, status: 'loading' });
    const payload = new FormData();
    payload.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || ''; 
      
      const res = await fetch(`${API_URL}/api/knowledge/upload-pdf`, {
        method: 'POST',
        headers: { 
            'Authorization': `Bearer ${token}`
        },
        body: payload
      });
      
      const data = await res.json();

      if (res.ok) {
        fetchData();
      } else {
        setPdfSlot({ status: 'empty' });
        triggerSlotError('pdf', data.error || "Upload Failed");
      }
    } catch (err) { 
        console.error(err);
        setPdfSlot({ status: 'empty' });
        triggerSlotError('pdf', "Network Error");
    }
  };

  const handleWebSync = async (url) => {
    setShowWebModal(false); 
    
    if (!url || !url.startsWith('http')) {
        triggerSlotError('web', "Invalid URL (Use https://)");
        return;
    }

    setUrlSlot({ ...urlSlot, status: 'loading' });
    
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/knowledge/sync-web', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const data = await res.json();

      if (res.ok) {
        fetchData();
      } else { 
        setUrlSlot({ status: 'empty' });
        triggerSlotError('web', data.error || "Sync Failed");
      }
    } catch (err) { 
        setUrlSlot({ status: 'empty' }); 
        triggerSlotError('web', "Network Error");
    }
  };

  const handleDelete = async () => {
    const type = deleteTarget;
    if (!type) return;
    setDeleteTarget(null);

    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`/api/knowledge/slot/${type}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        if (type === 'pdf') setPdfSlot({ status: 'empty', name: '', date: '' });
        if (type === 'web') setUrlSlot({ status: 'empty', name: '', date: '' });
      }
    } catch (err) { console.error(err); }
  };

  if (isLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center relative font-sans text-white">
        <GradientBlob className="w-full max-w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <BookOpen className="w-12 h-12 text-white/20" />
          <p className="text-sm font-bold text-white/20 tracking-widest uppercase">Syncing Knowledge...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white px-4 md:px-6 pt-4 pb-20 relative overflow-hidden font-sans">
      <GradientBlob className="w-full max-w-[800px] h-[800px] top-[-20%] -left-40 animate-pulse" />

      {/* --- FLOATING NOTIFICATIONS (Dynamic Island Style) --- */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[150] w-full max-w-sm pointer-events-none flex justify-center">
        
        {showSuccess && (
          <div className="pointer-events-auto flex items-center gap-3 px-5 py-2.5 bg-[#0F111A]/90 backdrop-blur-xl border border-emerald-500/20 rounded-full shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)] animate-in slide-in-from-top-4 fade-in duration-300">
            <CheckCircle2 size={18} className="text-emerald-400 fill-emerald-950" />
            <span className="text-sm font-bold text-white tracking-wide">Changes Saved</span>
          </div>
        )}

        {showError && (
          <div className="pointer-events-auto flex items-center gap-3 px-5 py-2.5 bg-[#0F111A]/90 backdrop-blur-xl border border-red-500/20 rounded-full shadow-[0_0_40px_-10px_rgba(239,68,68,0.3)] animate-in slide-in-from-top-4 fade-in duration-300">
            <XCircle size={18} className="text-red-400 fill-red-950" />
            <span className="text-sm font-bold text-white tracking-wide">Save Failed !</span>
          </div>
        )}

      </div>

      {showWebModal && (
        <UrlInputModal 
            onClose={() => setShowWebModal(false)} 
            onSubmit={handleWebSync} 
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal 
            type={deleteTarget} 
            onClose={() => setDeleteTarget(null)} 
            onConfirm={handleDelete} 
        />
      )}

      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-3">
              <Settings2 className="text-indigo-500" size={24} md:size={28} />
              Agent Knowledge
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">Train your AI with your business identity and data.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

          <div className="lg:col-span-7 h-full">
            <div className="bg-[#0A0A0B] border border-white/5 rounded-[24px] overflow-hidden shadow-2xl relative flex flex-col h-full">

              <div className="bg-white/[0.02] border-b border-white/5 p-5 md:p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400"><Building2 size={18} /></div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Business Identity</h3>
                </div>
              </div>

              <div className="p-5 md:p-8 space-y-6 flex-1">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup
                    label={
                      <span className="flex items-center gap-1">
                        Business Name <span className="text-red-500 font-bold">*</span>
                      </span>
                    }
                    placeholder="e.g. FitCore Gym"
                    value={formData.businessName}
                    onChange={(e) => handleChange('businessName', e.target.value)}
                    error={fieldErrors['businessName']}
                  />
                  <InputGroup
                    label={
                      <span className="flex items-center gap-1">
                        Industry <span className="text-red-500 font-bold">*</span>
                      </span>
                    }
                    placeholder="e.g. Health & Fitness"
                    value={formData.industry}
                    onChange={(e) => handleChange('industry', e.target.value)}
                    error={fieldErrors['industry']}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup
                    label="Public Email"
                    placeholder="support@fitcore.com"
                    icon={Mail}
                    value={formData.supportEmail}
                    onChange={(e) => handleChange('supportEmail', e.target.value)}
                    error={fieldErrors['supportEmail']}
                  />
                  <InputGroup
                    label="Public Phone"
                    placeholder="+1 (555) 000-0000"
                    icon={Phone}
                    value={formData.supportPhone}
                    onChange={(e) => handleChange('supportPhone', e.target.value)}
                    error={fieldErrors['supportPhone']}
                  />
                </div>

                <InputGroup
                  label={
                    <span className="flex items-center gap-2">
                      <LinkIcon size={12} className="text-indigo-400" /> Goal URL (Redirect)
                    </span>
                  }
                  placeholder="https://fitcore.com/book-demo"
                  value={formData.redirectUrl}
                  onChange={(e) => handleChange('redirectUrl', e.target.value)}
                  error={fieldErrors['redirectUrl']}
                />
              </div>

              <div className="p-5 md:p-6 border-t border-white/5 bg-white/[0.02] mt-auto">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="w-full py-4 text-xs font-black uppercase tracking-[0.2em] bg-white text-black hover:bg-gray-200 transition-all"
                >
                  {isSaving ? <span className="flex items-center justify-center gap-2"><Loader2 className="animate-spin" size={14} /> Saving...</span> : "Save Configuration"}
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6 h-full">

            <div className="flex items-center justify-between px-2 shrink-0">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <UploadCloud size={16} className="text-indigo-400" /> Data Sources
              </h3>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">2 Slots Available</span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="application/pdf"
              onChange={handlePdfUpload}
            />

            <KnowledgeSlot
              type="document"
              title="Primary Document"
              subtitle="PDF / CSV Catalog (Max 20MB)"
              data={pdfSlot}
              error={pdfError}
              onClick={() => pdfSlot.status === 'empty' && fileInputRef.current?.click()}
              onDelete={() => setDeleteTarget('pdf')}
            />

            <KnowledgeSlot
              type="web"
              title="Web Link"
              subtitle="Website / FAQ Page"
              data={urlSlot}
              error={webError}
              onClick={() => urlSlot.status === 'empty' && setShowWebModal(true)}
              onDelete={() => setDeleteTarget('web')}
            />

            <div className="bg-indigo-500/5 border border-indigo-500/10 p-5 rounded-[24px] flex gap-4 items-start flex-1">
              <div className="shrink-0 mt-0.5"><Info size={16} className="text-indigo-400" /></div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Quick Guide</h4>
                <p className="text-xs text-indigo-200/60 leading-relaxed">
                  Simply upload your <strong>product data (PDF)</strong> and fill in your <strong>basic business details</strong>. We use this information to answer your customers' questions instantly and guide them to buy from you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UrlInputModal = ({ onClose, onSubmit }) => {
    const [url, setUrl] = useState('');
    
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-[90vw] max-w-md p-6 shadow-2xl relative">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-white">Sync Website</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={20}/></button>
                </div>
                <div className="space-y-4">
                    <InputGroup 
                        label="Website URL"
                        placeholder="https://mysite.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        autoFocus
                    />
                    <div className="flex gap-3 pt-2">
                        <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
                        <Button 
                            className="flex-1" 
                            onClick={() => onSubmit(url)}
                        >
                            Sync URL
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DeleteConfirmModal = ({ type, onClose, onConfirm }) => {
    const label = type === 'pdf' ? 'Document Data' : 'Website Data';
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
             <div className="bg-[#0F111A] border border-white/10 rounded-2xl w-[90vw] max-w-sm p-6 shadow-2xl relative text-center">
                 <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                     <AlertTriangle className="text-red-500" size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-white mb-2">Delete {label}?</h3>
                 <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                     This will remove all knowledge trained from this source. The AI will no longer be able to answer questions related to it.
                 </p>
                 <div className="flex gap-3">
                     <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
                     <Button 
                         className="flex-1 bg-red-600 hover:bg-red-700 text-white border-none" 
                         onClick={onConfirm}
                     >
                         Delete
                     </Button>
                 </div>
             </div>
        </div>
    );
};

const KnowledgeSlot = ({ type, title, subtitle, data, error, onDelete, onClick }) => {
  const isEmpty = data.status === 'empty';
  const isLoading = data.status === 'loading';
  const Icon = type === 'document' ? FileText : Globe;
  const activeColor = type === 'document' ? 'indigo' : 'purple';

  let containerClasses = "";
  if (error) {
      containerClasses = "border-2 border-red-500/50 bg-red-500/5 cursor-not-allowed animate-in shake";
  } else if (isEmpty || isLoading) {
      containerClasses = "border-2 border-dashed border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/20 cursor-pointer";
  } else {
      containerClasses = `border border-white/5 bg-[#08090F] shadow-xl relative overflow-hidden`;
  }

  return (
    <div
      onClick={(!isLoading && !error) ? onClick : undefined}
      className={`h-40 rounded-[24px] transition-all group relative shrink-0 flex flex-col justify-center ${containerClasses}`}
    >
      <style>{`
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        .animate-in.shake { animation: shake 0.4s ease-in-out; }
      `}</style>

      {error ? (
         <div className="flex flex-col items-center justify-center gap-2 text-red-400 px-4 text-center">
             <AlertCircle size={24} />
             <p className="text-xs font-bold uppercase tracking-widest">{error}</p>
         </div>
      ) : isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 text-gray-500 animate-pulse">
          <Loader2 size={24} className={`animate-spin text-${activeColor}-500`} />
          <p className="text-xs font-bold uppercase tracking-widest">Processing...</p>
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center gap-3 text-gray-600 group-hover:text-gray-400 transition-colors">
          <div className="p-3 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-300">
            <FileUp size={24} />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-white mb-0.5">Connect {title}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">{subtitle}</p>
          </div>
        </div>
      ) : (
        <div className="p-6 flex items-center gap-5 relative z-10" onClick={(e) => e.stopPropagation()}>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-${activeColor}-500/10 border border-${activeColor}-500/20 text-${activeColor}-400 shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)]`}>
            <Icon size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-${activeColor}-500/10 text-${activeColor}-400 border border-${activeColor}-500/10`}>Active</span>
              <span className="text-[10px] text-gray-600 font-mono">{data.size || 'Synced'}</span>
            </div>
            <h4 className="text-sm font-bold text-white truncate">{data.name}</h4>
            <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
              <CheckCircle2 size={10} className="text-emerald-500" /> {data.date}
            </p>
          </div>

          <button onClick={onDelete} className="p-3 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <Trash2 size={18} />
          </button>
        </div>
      )}

      {!isEmpty && !isLoading && !error && (
        <div className={`absolute -right-10 -top-10 w-32 h-32 bg-${activeColor}-500/10 blur-[50px] rounded-full pointer-events-none`} />
      )}
    </div>
  );
};

export default KnowledgeBasePage;