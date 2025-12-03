import React from 'react';
import { Globe, Zap, Save, Building2, Target, ShieldAlert } from 'lucide-react';
import Card from '../../components/ui/Card';
import InputGroup from '../../components/ui/InputGroup';
import Button from '../../components/ui/Button';

const KnowledgeBasePage = () => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
    
    {/* Page Header */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-white">Knowledge Base</h2>
        <p className="text-gray-400 text-sm">Configure the brain of your AI agent with deep context.</p>
      </div>
      <div className="hidden md:block">
        <Button>
          <Save className="w-4 h-4" /> Save Changes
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
              defaultValue="Acme Corp" 
              placeholder="e.g. AgentX"
            />
            <InputGroup 
              label="Industry / Niche" 
              defaultValue="SaaS / B2B AI" 
              placeholder="e.g. Fintech"
            />
          </div>

          <InputGroup 
            label="Mission Statement & USP" 
            multiline 
            defaultValue="We help companies automate their sales workflow. Our USP is 500ms latency voice AI."
            placeholder="What do you do and why are you different?"
          />

          <InputGroup 
            label="Target Audience (ICP)" 
            placeholder="e.g. CTOs of Series A startups, Marketing Directors..."
            defaultValue="VP of Sales at Mid-Market Tech companies"
          />

          <InputGroup 
            label="Brand Tone & Voice" 
            placeholder="e.g. Professional, Empathetic, Aggressive, Consultative"
            defaultValue="Consultative, Professional, and slightly witty."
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
              defaultValue="SalesBot 3000" 
            />
            <InputGroup 
              label="Pricing Model" 
              defaultValue="$499/mo + usage" 
              placeholder="e.g. Freemium, Enterprise License"
            />
          </div>

          <InputGroup 
            label="Key Features & Benefits" 
            multiline 
            defaultValue="- 24/7 Availability&#10;- Instant CRM Sync&#10;- Human-like intonation"
            placeholder="List the top 3-5 features..."
          />

          <InputGroup 
            label="Main Competitors" 
            placeholder="Who are we up against?"
            defaultValue="Competitor A, Legacy Call Centers"
          />

          <div className="pt-2">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-500">Objection Handling</span>
            </div>
            <InputGroup 
              label="Common Objections & Rebuttals" 
              multiline 
              placeholder="Q: It's too expensive. A: We actually save you 40% on headcount..."
              defaultValue="Obj: 'I'm not interested.' &#10;Ans: 'I completely understand. I'm not asking for a commitment, just 2 minutes to show you how we saved [Competitor] 20 hours a week.'"
            />
          </div>
        </div>
      </Card>
    </div>
    
    {/* Floating Mobile Save Button (Visible on all screens for ease) */}
    <div className="fixed bottom-6 right-6 md:hidden z-50">
      <Button className="shadow-2xl shadow-indigo-500/50 rounded-full w-14 h-14 !p-0 flex items-center justify-center">
        <Save className="w-6 h-6" />
      </Button>
    </div>
  </div>
);

export default KnowledgeBasePage;