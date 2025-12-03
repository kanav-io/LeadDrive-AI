import React from 'react';
import { 
  Sliders, 
  Users, 
  CreditCard, 
  Bell, 
  Shield, 
  Moon, 
  Sun, 
  Monitor,
  Volume2,
  Mic,
  Key,
  Save
} from 'lucide-react';
import Card from '../../components/ui/Card';
import InputGroup from '../../components/ui/InputGroup';
import Button from '../../components/ui/Button';

const SettingsPage = () => (
  <div className="max-w-5xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
    
    {/* Header */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-gray-400 text-sm">Manage agent behavior, account preferences, and billing.</p>
      </div>
      <div className="hidden md:block">
        <Button>
          <Save className="w-4 h-4" /> Save Changes
        </Button>
      </div>
    </div>

    {/* 1. AGENT BEHAVIOR SECTION */}
    <Card>
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
        <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
          <Sliders className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Agent Behavior</h3>
          <p className="text-xs text-gray-500">Fine-tune how your AI interacts with prospects.</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Tone & Style */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Conversation Tone</label>
            <select className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer">
              <option>Professional & Consultative</option>
              <option>Friendly & Casual</option>
              <option>Direct & Assertive</option>
              <option>Empathetic & Soft</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Voice Model</label>
            <select className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer">
              <option>Adam (Deep, Trustworthy)</option>
              <option>Sarah (Bright, Energetic)</option>
              <option>James (British, Formal)</option>
              <option>Custom Voice Clone (Enterprise)</option>
            </select>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-6 pt-4 border-t border-white/5">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-gray-500" /> Speaking Rate
              </label>
              <span className="text-xs text-indigo-400">1.1x (Natural Fast)</span>
            </div>
            <input type="range" className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>0.5x</span>
              <span>2.0x</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Mic className="w-4 h-4 text-gray-500" /> Interruption Sensitivity
              </label>
              <span className="text-xs text-indigo-400">High</span>
            </div>
            <input type="range" className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
            <p className="text-xs text-gray-500 mt-1">Determines how easily the agent stops talking when the prospect speaks.</p>
          </div>
        </div>

        {/* Toggles */}
        <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
          <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
            <input type="checkbox" defaultChecked className="mt-1 w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-600 focus:ring-indigo-500" />
            <div>
              <label className="text-sm font-medium text-white block">Verbal Affirmations</label>
              <p className="text-xs text-gray-500">Agent uses "uh-huh", "right", "I see" to show active listening.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
            <input type="checkbox" defaultChecked className="mt-1 w-4 h-4 rounded border-gray-700 bg-gray-900 text-indigo-600 focus:ring-indigo-500" />
            <div>
              <label className="text-sm font-medium text-white block">Filler Words</label>
              <p className="text-xs text-gray-500">Injects natural "ums" and "ahs" to sound less robotic.</p>
            </div>
          </div>
        </div>
      </div>
    </Card>

    {/* 2. ACCOUNT & SECURITY SECTION */}
    <div className="grid lg:grid-cols-2 gap-6">
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
            <Users className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-lg font-bold text-white">Profile Settings</h3>
        </div>
        <div className="space-y-4">
          <InputGroup label="Full Name" defaultValue="Alex Hamilton" />
          <InputGroup label="Work Email" defaultValue="alex@agentx.ai" />
          <div className="pt-2">
            <label className="block text-sm font-medium text-gray-400 mb-2">Role</label>
            <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-gray-500 text-sm">
              Administrator (Owner)
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-rose-500/10 rounded-lg border border-rose-500/20">
            <Shield className="w-5 h-5 text-rose-400" />
          </div>
          <h3 className="text-lg font-bold text-white">Security & API</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">API Key</label>
            <div className="flex gap-2">
              <input 
                type="password" 
                value="sk_live_51Mz...X9s2" 
                readOnly 
                className="flex-1 bg-gray-950 border border-gray-800 rounded-lg py-3 px-4 text-gray-500 font-mono text-sm"
              />
              <Button variant="secondary" className="!px-3">
                <Key className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="pt-4 border-t border-white/5">
            <Button variant="outline" className="w-full text-sm">Change Password</Button>
          </div>
          <div>
             <Button variant="danger" className="w-full text-sm bg-red-500/5 hover:bg-red-500/10 border-red-500/20 text-red-400">
               Delete Account
             </Button>
          </div>
        </div>
      </Card>
    </div>

    {/* 3. APP PREFERENCES */}
    <Card>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
          <Monitor className="w-5 h-5 text-blue-400" />
        </div>
        <h3 className="text-lg font-bold text-white">Interface Preferences</h3>
      </div>
      
      <div className="grid md:grid-cols-3 gap-4">
        <div className="border border-indigo-500 bg-indigo-500/5 rounded-xl p-4 cursor-pointer relative">
          <div className="absolute top-3 right-3 w-4 h-4 bg-indigo-500 rounded-full border-4 border-gray-950"></div>
          <Moon className="w-6 h-6 text-indigo-400 mb-3" />
          <h4 className="font-medium text-white text-sm">Midnight Dark</h4>
          <p className="text-xs text-gray-500 mt-1">High contrast for low light.</p>
        </div>
        
        <div className="border border-gray-800 bg-gray-900/50 rounded-xl p-4 cursor-pointer hover:border-gray-600 transition-colors opacity-50">
          <Sun className="w-6 h-6 text-gray-400 mb-3" />
          <h4 className="font-medium text-white text-sm">Daylight</h4>
          <p className="text-xs text-gray-500 mt-1">Coming soon.</p>
        </div>

        <div className="border border-gray-800 bg-gray-900/50 rounded-xl p-4 cursor-pointer hover:border-gray-600 transition-colors">
          <Bell className="w-6 h-6 text-gray-400 mb-3" />
          <h4 className="font-medium text-white text-sm">Notifications</h4>
          <p className="text-xs text-gray-500 mt-1">Email digests & alerts.</p>
        </div>
      </div>
    </Card>

    {/* Mobile Save Button */}
    <div className="fixed bottom-6 right-6 md:hidden z-50">
      <Button className="shadow-2xl shadow-indigo-500/50 rounded-full w-14 h-14 !p-0 flex items-center justify-center">
        <Save className="w-6 h-6" />
      </Button>
    </div>

  </div>
);

export default SettingsPage;