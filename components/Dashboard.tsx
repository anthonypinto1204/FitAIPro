
import React from 'react';
import { AppState } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { TrendingUp, Zap, Target, Activity } from 'lucide-react';

interface DashboardProps {
  state: AppState;
  setActiveTab: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, setActiveTab }) => {
  const { user, foodLogs, activeSession } = state;
  
  const today = new Date().setHours(0,0,0,0);
  const todaysLogs = foodLogs.filter(log => new Date(log.timestamp).setHours(0,0,0,0) === today);
  
  const consumedCals = todaysLogs.reduce((acc, curr) => acc + curr.calories, 0);
  const consumedProtein = todaysLogs.reduce((acc, curr) => acc + curr.protein, 0);
  const consumedCarbs = todaysLogs.reduce((acc, curr) => acc + curr.carbs, 0);
  const consumedFats = todaysLogs.reduce((acc, curr) => acc + curr.fats, 0);

  const calRemaining = Math.max(0, user.dailyCalorieTarget - consumedCals);
  const calPercentage = Math.min(100, (consumedCals / user.dailyCalorieTarget) * 100);

  const macroData = [
    { name: 'Protein', value: consumedProtein, target: user.macrosTarget.protein, color: '#22d3ee' },
    { name: 'Carbs', value: consumedCarbs, target: user.macrosTarget.carbs, color: '#4ade80' },
    { name: 'Fats', value: consumedFats, target: user.macrosTarget.fats, color: '#facc15' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-px w-8 bg-cyan-500"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500">Health Overview</span>
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter">DASHBOARD</h1>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
            System Active
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calorie Progress - Centered and Fixed Scaling */}
        <div className="glass rounded-[48px] p-10 flex flex-col items-center justify-center relative group overflow-hidden min-h-[400px]">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          
          <div className="relative w-full max-w-[280px] aspect-square flex items-center justify-center">
            <svg viewBox="0 0 224 224" className="w-full h-full transform -rotate-90 block">
              <circle cx="112" cy="112" r="100" stroke="rgba(255,255,255,0.05)" strokeWidth="12" fill="transparent" />
              <circle 
                cx="112" cy="112" r="100" stroke="url(#cyan-grad)" strokeWidth="12" fill="transparent" 
                strokeDasharray={628.3}
                strokeDashoffset={628.3 - (628.3 * calPercentage) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]"
              />
              <defs>
                <linearGradient id="cyan-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-black text-white tracking-tighter leading-none">{consumedCals}</span>
              <span className="text-[10px] text-cyan-400 uppercase tracking-[0.3em] font-black mt-2">Calories</span>
            </div>
          </div>
          
          <div className="mt-10 text-center">
            <span className="text-sm font-bold text-gray-400">Target Remaining: </span>
            <span className="text-sm font-black text-white">{calRemaining} kcal</span>
          </div>
        </div>

        {/* Macros */}
        <div className="lg:col-span-2 glass rounded-[48px] p-10 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-black text-white mb-10 tracking-tight flex items-center gap-3">
              <TrendingUp className="text-cyan-400" size={24} />
              MACRONUTRIENTS
            </h3>
            <div className="space-y-10">
              {macroData.map((macro) => (
                <div key={macro.name} className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-black text-white tracking-widest uppercase">{macro.name}</span>
                    <span className="text-xs font-bold text-gray-500 tracking-tighter">{macro.value}g <span className="opacity-30">/</span> {macro.target}g</span>
                  </div>
                  <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden p-0.5 border border-white/5">
                    <div 
                      className="h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(0,0,0,0.5)]" 
                      style={{ 
                        width: `${Math.min(100, (macro.value / macro.target) * 100)}%`, 
                        backgroundColor: macro.color,
                        boxShadow: `0 0 15px ${macro.color}44`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Workout Info */}
        <div className="glass-dark rounded-[48px] p-10 relative overflow-hidden group min-h-[240px] flex items-center">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
            <Zap size={80} className="text-cyan-400" />
          </div>
          
          <div className="relative z-10 w-full">
            <h3 className="text-2xl font-black text-white mb-2 uppercase">Workout Status</h3>
            {activeSession ? (
              <div className="space-y-6">
                <p className="text-gray-400 font-medium">Session in progress: <span className="text-cyan-400 font-black">{activeSession.dayName}</span></p>
                <button 
                  onClick={() => setActiveTab('workouts')}
                  className="bg-cyan-500 text-black px-10 py-4 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-105 active:scale-95 transition-all"
                >
                  Resume Session
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-gray-400 font-medium">Ready to train? Start your scheduled routine.</p>
                <button 
                  onClick={() => setActiveTab('workouts')}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 px-10 py-4 rounded-[24px] font-black text-xs uppercase tracking-widest transition-all"
                >
                  Start Workout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* AI Advisor Card */}
        <div className="glass rounded-[48px] p-10 flex flex-col justify-center border-l-4 border-l-cyan-500 min-h-[240px]">
          <h3 className="text-xs font-black text-cyan-500 mb-4 tracking-[0.4em] uppercase">AI Advisor</h3>
          <p className="text-lg text-white font-medium italic leading-relaxed">
            "You are currently on track for your daily goals. Keep your protein intake high for muscle recovery."
          </p>
          <div className="mt-6 flex items-center gap-4">
             <div className="h-px flex-1 bg-white/10"></div>
             <Activity className="text-white/20" size={16} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
