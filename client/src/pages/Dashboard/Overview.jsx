import React from 'react';
import { 
  ArrowUpRight, 
  Wallet, 
  Zap, 
  Target, 
  TrendingUp, 
  CheckCircle2,
  Clock
} from 'lucide-react';
import Card from '../../components/ui/Card';

const OverviewPage = () => (
  <div className="space-y-6 animate-in fade-in duration-500">
    
    {/* 1. TOP ROW: High-Impact Vanity Metrics */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Revenue - The ultimate success metric */}
      <Card className="p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Wallet className="w-12 h-12 text-indigo-400" />
        </div>
        <div className="text-gray-400 text-sm font-medium mb-1">Total Revenue Generated</div>
        <div className="text-2xl font-bold text-white">$124,500</div>
        <div className="flex items-center gap-1 text-emerald-400 text-xs mt-2 font-medium">
          <ArrowUpRight className="w-3 h-3" /> +12.5% this month
        </div>
      </Card>

      {/* Cost Savings - Shows the 'Why' of your product. Always looks impressive. */}
      <Card className="p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <TrendingUp className="w-12 h-12 text-emerald-400" />
        </div>
        <div className="text-gray-400 text-sm font-medium mb-1">Est. Human Capital Saved</div>
        <div className="text-2xl font-bold text-white">$48,200</div>
        <div className="text-gray-500 text-xs mt-2">
          vs. hiring 4 full-time SDRs
        </div>
      </Card>

      {/* Qualified Leads - Focuses on QUALITY outcomes, not just call volume */}
      <Card className="p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Target className="w-12 h-12 text-purple-400" />
        </div>
        <div className="text-gray-400 text-sm font-medium mb-1">Qualified Opportunities</div>
        <div className="text-2xl font-bold text-white">342</div>
        <div className="flex items-center gap-1 text-emerald-400 text-xs mt-2 font-medium">
          <ArrowUpRight className="w-3 h-3" /> 18% conversion rate
        </div>
      </Card>

      {/* Efficiency - Shows the AI is working 24/7 without needing breaks */}
      <Card className="p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Zap className="w-12 h-12 text-amber-400" />
        </div>
        <div className="text-gray-400 text-sm font-medium mb-1">Outreach Velocity</div>
        <div className="text-2xl font-bold text-white">1,240</div>
        <div className="text-gray-500 text-xs mt-2">
          calls/emails per hour
        </div>
      </Card>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 2. MAIN CHART: Volume Visualization */}
      <Card className="lg:col-span-2 min-h-[300px] flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-medium text-white">Pipeline Velocity</h3>
            <p className="text-xs text-gray-500">Leads processed over time</p>
          </div>
          <div className="flex gap-2">
            <span className="flex items-center gap-2 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span> AI Agents
            </span>
          </div>
        </div>
        
        {/* Abstract Chart Representation */}
        <div className="flex-1 flex items-end justify-between gap-2 h-48 px-2 pb-2 border-b border-white/5">
          {[45, 60, 75, 50, 80, 95, 85, 90, 100, 110, 105, 120].map((h, i) => (
            <div key={i} className="w-full bg-gray-800/50 rounded-t-sm hover:bg-indigo-600 transition-all duration-500 relative group overflow-hidden">
               {/* Gradient Fill */}
               <div className="absolute bottom-0 w-full bg-gradient-to-t from-indigo-600 to-purple-500 opacity-60 hover:opacity-100 transition-opacity" style={{ height: `${h}%` }}></div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 px-2 pt-3">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
        </div>
      </Card>

      {/* 3. SENTIMENT ANALYSIS: Reassures client the AI is polite/effective */}
      <Card className="flex flex-col">
        <div className="mb-6">
          <h3 className="text-lg font-medium text-white">Call Sentiment</h3>
          <p className="text-xs text-gray-500">AI emotional intelligence rating</p>
        </div>
        
        <div className="flex-1 space-y-6">
          {/* Positive */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Positive
              </span>
              <span className="text-gray-400">68%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[68%] rounded-full"></div>
            </div>
          </div>

          {/* Neutral */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" /> Neutral
              </span>
              <span className="text-gray-400">24%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gray-500 w-[24%] rounded-full"></div>
            </div>
          </div>

          {/* Negative - Keep this number LOW in visuals to avoid scaring clients */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white flex items-center gap-2">
                <span className="w-4 h-4 border border-rose-500/50 rounded-full flex items-center justify-center text-[10px] text-rose-500">!</span> 
                Objection
              </span>
              <span className="text-gray-400">8%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500/50 w-[8%] rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="mt-auto pt-6 border-t border-white/5">
          <p className="text-xs text-gray-500 italic">
            "Your agents are performing in the top 5% of emotional intelligence benchmarks."
          </p>
        </div>
      </Card>
    </div>
  </div>
);

export default OverviewPage;