
import React from 'react';
import { AppSettings } from '../types';
import { Home, Utensils, Activity, LineChart, MessageSquare, Settings as SettingsIcon, Zap } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  settings: AppSettings;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, settings, activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard', icon: <Home size={20} />, label: 'Dashboard' },
    { id: 'food', icon: <Utensils size={20} />, label: 'Food' },
    { id: 'workouts', icon: <Activity size={20} />, label: 'Workout' },
    { id: 'dynamics', icon: <LineChart size={20} />, label: 'Dynamics' },
    { id: 'advisor', icon: <MessageSquare size={20} />, label: 'Advisor' },
    { id: 'settings', icon: <SettingsIcon size={20} />, label: 'Settings' },
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col md:flex-row bg-[#050505] selection:bg-cyan-500/30 overflow-hidden">
      {/* Dynamic Background Layer */}
      <div 
        className="fixed inset-0 pointer-events-none transition-all duration-1000 ease-in-out"
        style={{
          backgroundImage: `url(${settings.bgImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: `${settings.bgPosition.x}% ${settings.bgPosition.y}%`,
          opacity: settings.bgOpacity * 0.4,
          filter: 'grayscale(0.5) contrast(1.2)',
          zIndex: 0
        }}
      />
      
      {/* Futuristic Scanline Effect */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[1]" style={{ backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }}></div>

      {/* Navigation */}
      <nav className="z-50 w-full md:w-24 bg-black/40 backdrop-blur-3xl border-t md:border-t-0 md:border-r border-white/10 h-[80px] md:h-screen fixed bottom-0 md:sticky md:top-0 flex md:flex-col order-last md:order-first pb-safe transition-all duration-500 hover:md:w-64 group">
        <div className="hidden md:flex items-center gap-4 p-6 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500 flex items-center justify-center text-black shadow-[0_0_20px_rgba(6,182,212,0.5)]">
            <Zap size={24} strokeWidth={3} />
          </div>
          <h1 className="text-xl font-black tracking-tighter text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">FITAI<span className="text-cyan-400">PRO</span></h1>
        </div>

        <div className="flex md:flex-col flex-row justify-around md:justify-start w-full md:px-3 py-2 md:py-4 gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-5 px-4 md:px-5 py-3 md:py-4 rounded-2xl transition-all duration-500 relative ${
                activeTab === tab.id 
                  ? 'text-cyan-400' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              {activeTab === tab.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan-400 rounded-r-full hidden md:block shadow-[0_0_15px_#22d3ee]" />
              )}
              <div className={`${activeTab === tab.id ? 'scale-110' : 'scale-100'} transition-transform drop-shadow-[0_0_5px_currentColor]`}>
                {tab.icon}
              </div>
              <span className="text-[9px] md:text-xs font-black tracking-widest uppercase md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 overflow-y-auto w-full pt-safe no-scrollbar">
        <div className="max-w-5xl mx-auto p-4 md:p-12 pb-[120px] md:pb-12">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
