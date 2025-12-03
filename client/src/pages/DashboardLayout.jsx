import React, { useState } from 'react';
import { 
  BarChart3, 
  Database, 
  BookOpen, 
  Settings, 
  Bot, 
  LogOut 
} from 'lucide-react';

// Import components from the Dashboard FOLDER
import OverviewPage from './Dashboard/Overview';
import LeadDataPage from './Dashboard/LeadData';
import KnowledgeBasePage from './Dashboard/KnowledgeBase';
import SettingsPage from './Dashboard/Settings';

const DashboardLayout = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const sidebarItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { id: 'leads', icon: Database, label: 'Lead Data' },
    { id: 'knowledge', icon: BookOpen, label: 'Knowledge Base' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <OverviewPage />;
      case 'leads': return <LeadDataPage />;
      case 'knowledge': return <KnowledgeBasePage />;
      case 'settings': return <SettingsPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-black text-gray-100 font-sans selection:bg-indigo-500/30">
      {/* Sidebar - 'hidden' class removed to ensure visibility */}
      <aside className="w-64 border-r border-white/10 bg-gray-950 flex flex-col fixed h-full top-0 left-0 z-10">
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center">
              <Bot className="text-white w-4 h-4" />
            </div>
            <span className="text-lg font-bold tracking-tight">AgentX</span>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id 
                  ? 'bg-indigo-600/10 text-indigo-400' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-white px-2 py-2 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 md:ml-64 bg-black min-h-screen flex flex-col">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 md:px-10 bg-black/50 backdrop-blur sticky top-0 z-40">
          <h2 className="text-xl font-semibold text-white capitalize">{sidebarItems.find(i => i.id === activeTab)?.label}</h2>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-medium text-white border border-gray-700">
              JD
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 md:p-10">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;