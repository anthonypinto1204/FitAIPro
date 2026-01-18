
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, Cell } from 'recharts';
import { AppState } from '../types';
import { TrendingUp, Utensils, Activity, Flame, Target, Database } from 'lucide-react';

interface DynamicsProps {
  state: AppState;
}

const Dynamics: React.FC<DynamicsProps> = ({ state }) => {
  const [tab, setTab] = useState<'nutrition' | 'workout'>('nutrition');

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
    const logs = state.foodLogs.filter(log => new Date(log.timestamp).toDateString() === d.toDateString());
    return {
      name: dayStr,
      calories: logs.reduce((a, b) => a + b.calories, 0),
      protein: logs.reduce((a, b) => a + b.protein, 0),
      carbs: logs.reduce((a, b) => a + b.carbs, 0),
      fats: logs.reduce((a, b) => a + b.fats, 0),
    };
  });

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-1000 pb-20">
      <header className="mb-12">
        <div className="flex items-center gap-2 mb-2">
          <Database className="text-cyan-500" size={14} />
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-cyan-500">Statistics</span>
        </div>
        <h2 className="text-5xl font-black text-white tracking-tighter leading-none">DYNAMICS</h2>
      </header>

      <div className="flex bg-white/5 backdrop-blur-3xl p-2 rounded-[32px] border border-white/10 max-w-md">
        <button 
          onClick={() => setTab('nutrition')}
          className={`flex-1 py-4 px-3 rounded-2xl flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${tab === 'nutrition' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'text-gray-500 hover:text-white'}`}
        >
          <Utensils size={14} />
          Food Stats
        </button>
        <button 
          onClick={() => setTab('workout')}
          className={`flex-1 py-4 px-3 rounded-2xl flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${tab === 'workout' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'text-gray-500 hover:text-white'}`}
        >
          <Activity size={14} />
          Workout Stats
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10">
        {tab === 'nutrition' ? (
          <div className="space-y-10">
            <div className="glass rounded-[56px] p-10 h-[500px] relative group border-t-4 border-t-cyan-500">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h4 className="text-2xl font-black text-white tracking-tight">Calorie Trends</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400/60 mt-2">Daily Intake Summary</p>
                </div>
                <div className="p-4 glass rounded-2xl text-cyan-400 border border-cyan-400/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                   <Flame size={24} />
                </div>
              </div>
              <ResponsiveContainer width="100%" height="60%">
                <AreaChart data={last7Days}>
                  <defs>
                    <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#4b5563'}} dy={15} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '20px' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="calories" stroke="#22d3ee" strokeWidth={5} fillOpacity={1} fill="url(#colorCal)" dot={{ fill: '#22d3ee', strokeWidth: 2, r: 6, stroke: '#000' }} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex justify-around pt-10 border-t border-white/5">
                 <div className="text-center">
                   <p className="text-[9px] font-black uppercase text-gray-500 tracking-[0.2em] mb-1">Weekly Mean</p>
                   <p className="text-2xl font-black text-white">{Math.round(last7Days.reduce((a,b)=>a+b.calories,0)/7)}</p>
                 </div>
                 <div className="text-center">
                   <p className="text-[9px] font-black uppercase text-gray-500 tracking-[0.2em] mb-1">Weekly Peak</p>
                   <p className="text-2xl font-black text-cyan-400">{Math.max(...last7Days.map(d=>d.calories))}</p>
                 </div>
              </div>
            </div>

            <div className="glass rounded-[56px] p-10 h-[450px] border-b-4 border-b-cyan-500/20">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h4 className="text-2xl font-black text-white tracking-tight">Macro Distribution</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mt-2">Nutritional Consistency</p>
                </div>
                <div className="p-4 glass rounded-2xl text-white/40">
                   <Target size={24} />
                </div>
              </div>
              <ResponsiveContainer width="100%" height="70%">
                <BarChart data={last7Days} barGap={6}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#4b5563'}} dy={10} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ borderRadius: '20px', border: 'none', background: 'rgba(0,0,0,0.9)' }} />
                  <Bar dataKey="protein" fill="#22d3ee" radius={[6, 6, 0, 0]} stackId="a" />
                  <Bar dataKey="carbs" fill="#4ade80" radius={[0, 0, 0, 0]} stackId="a" />
                  <Bar dataKey="fats" fill="#facc15" radius={[0, 0, 0, 0]} stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="glass rounded-[56px] p-20 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.05)_0%,_transparent_70%)]"></div>
              <div className="w-32 h-32 rounded-full glass flex items-center justify-center text-cyan-400 mb-10 border border-cyan-400/30 animate-pulse-glow">
                <TrendingUp size={64} strokeWidth={2.5} />
              </div>
              <h4 className="text-4xl font-black text-white mb-6 tracking-tighter uppercase">Workout Progress</h4>
              <p className="text-gray-400 font-medium leading-relaxed max-w-sm mb-12">
                Analyzing your training patterns. We compare your current performance against baseline metrics to provide progress suggestions.
              </p>
              <div className="w-full max-w-md bg-white/5 h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full w-[65%] rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500 mt-6">Analyzing History...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dynamics;
