
import React, { useState } from 'react';
import { UserProfile, AppSettings, Goal } from '../types';
import { THEME_PRESETS } from '../constants';
import { Save, Upload, Image as ImageIcon, Maximize, Move, Target, Calendar, User, Layout } from 'lucide-react';

interface SettingsProps {
  user: UserProfile;
  settings: AppSettings;
  updateUser: (user: UserProfile) => void;
  updateSettings: (settings: AppSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, settings, updateUser, updateSettings }) => {
  const [localUser, setLocalUser] = useState(user);
  const [localSettings, setLocalSettings] = useState(settings);

  const calculateTargets = () => {
    const weightKg = localUser.weight / 2.20462;
    const heightCm = localUser.height * 2.54;
    let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * localUser.age);
    bmr = localUser.gender === 'male' ? bmr + 5 : bmr - 161;
    const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 };
    let tdee = bmr * multipliers[localUser.activityLevel];
    if (localUser.goal === 'lose_weight_gain_muscle') tdee -= 400;
    if (localUser.goal === 'gain_muscle') tdee += 300;
    const target = Math.round(tdee);
    let proteinMultiplier = 1.0;
    if (localUser.goal === 'gain_muscle') proteinMultiplier = 1.2;
    if (localUser.goal === 'lose_weight_gain_muscle') proteinMultiplier = 1.1;
    const protein = Math.round(localUser.weight * proteinMultiplier); 
    const fats = Math.round((target * 0.25) / 9);
    const carbs = Math.round((target - (protein * 4) - (fats * 9)) / 4);
    setLocalUser(prev => ({ ...prev, dailyCalorieTarget: target, macrosTarget: { protein, carbs, fats } }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { setLocalSettings({ ...localSettings, bgImageUrl: ev.target?.result as string }); };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Settings</h2>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-2">User Profile & App Preferences</p>
        </div>
        <button 
          onClick={() => { updateUser(localUser); updateSettings(localSettings); }}
          className="bg-cyan-500 text-black px-10 py-4 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-105 active:scale-95 transition-all"
        >
          Save Changes
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Profile */}
        <div className="glass rounded-[48px] p-10 space-y-10 border-t-2 border-t-cyan-500/20">
          <div className="flex items-center gap-4 mb-2">
            <User className="text-cyan-400" size={24} />
            <h3 className="text-xl font-black text-white tracking-tight uppercase">User Profile</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Age</label>
              <input type="number" className="w-full p-5 rounded-2xl font-black" value={localUser.age} onChange={e => setLocalUser({...localUser, age: parseInt(e.target.value) || 0})}/>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Gender</label>
              <select className="w-full p-5 rounded-2xl font-black" value={localUser.gender} onChange={e => setLocalUser({...localUser, gender: e.target.value as any})}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Weight (Lbs)</label>
              <input type="number" className="w-full p-5 rounded-2xl font-black" value={localUser.weight} onChange={e => setLocalUser({...localUser, weight: parseInt(e.target.value) || 0})}/>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Height (Inches)</label>
              <input type="number" className="w-full p-5 rounded-2xl font-black" value={localUser.height} onChange={e => setLocalUser({...localUser, height: parseInt(e.target.value) || 0})}/>
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-white/5">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2"><Target size={12}/> Fitness Goal</label>
              <select className="w-full p-5 rounded-2xl font-black" value={localUser.goal} onChange={e => setLocalUser({...localUser, goal: e.target.value as Goal})}>
                <option value="lose_weight_gain_muscle">Recomp (Lose Weight/Gain Muscle)</option>
                <option value="gain_muscle">Bulk (Gain Muscle)</option>
                <option value="stay_in_shape">Maintain (Stay in Shape)</option>
              </select>
            </div>
          </div>

          <button onClick={calculateTargets} className="w-full glass py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] text-cyan-400 hover:bg-cyan-500/10 transition-all border border-cyan-400/20">
            Recalculate Targets
          </button>
          
          <div className="p-6 glass-dark rounded-[32px] border border-white/5">
              <label className="text-[9px] font-black text-cyan-500 uppercase tracking-widest block mb-4">Daily Calorie Target</label>
              <input type="number" className="w-full bg-transparent border-none text-4xl font-black text-white focus:ring-0 p-0" value={localUser.dailyCalorieTarget} onChange={e => setLocalUser({...localUser, dailyCalorieTarget: parseInt(e.target.value) || 0})}/>
          </div>
        </div>

        {/* Customization */}
        <div className="glass rounded-[48px] p-10 space-y-10 border-t-2 border-t-purple-500/20">
          <div className="flex items-center gap-4 mb-2">
            <Layout className="text-purple-400" size={24} />
            <h3 className="text-xl font-black text-white tracking-tight uppercase">Custom Theme</h3>
          </div>
          
          <div className="space-y-6">
            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Background Image</label>
            <div className="flex gap-4">
              <input 
                type="text" 
                className="flex-1 p-5 rounded-2xl font-medium text-xs tracking-tighter" 
                placeholder="Image URL" 
                value={localSettings.bgImageUrl} 
                onChange={e => setLocalSettings({...localSettings, bgImageUrl: e.target.value})}
              />
              <label className="glass p-5 rounded-2xl cursor-pointer hover:bg-white/10 transition-all flex items-center justify-center min-w-[64px]">
                <Upload size={20} className="text-gray-400" />
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload}/>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2"><Maximize size={12}/> Background Scale</label>
                <span className="text-[10px] font-black text-cyan-400">{localSettings.bgScale.toFixed(1)}x</span>
              </div>
              <input type="range" min="1" max="10" step="0.1" className="w-full accent-cyan-400" value={localSettings.bgScale} onChange={e => setLocalSettings({...localSettings, bgScale: parseFloat(e.target.value)})}/>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2"><Move size={12}/> Background Opacity</label>
                <span className="text-[10px] font-black text-cyan-400">{(localSettings.bgOpacity * 100).toFixed(0)}%</span>
              </div>
              <input type="range" min="0" max="1.0" step="0.01" className="w-full accent-cyan-400" value={localSettings.bgOpacity} onChange={e => setLocalSettings({...localSettings, bgOpacity: parseFloat(e.target.value)})}/>
            </div>
          </div>

          <div className="space-y-6">
            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Theme Color</label>
            <div className="flex gap-4 flex-wrap">
              {THEME_PRESETS.map(preset => (
                <button 
                  key={preset.name}
                  onClick={() => setLocalSettings({...localSettings, themeColor: preset.color})}
                  className={`w-12 h-12 rounded-2xl transition-all duration-500 ${localSettings.themeColor === preset.color ? 'ring-4 ring-offset-4 ring-offset-black ring-cyan-500 scale-110' : 'opacity-40 hover:opacity-100'}`}
                  style={{ backgroundColor: preset.color, boxShadow: localSettings.themeColor === preset.color ? `0 0 20px ${preset.color}` : 'none' }}
                />
              ))}
            </div>
          </div>
          
          <div className="p-8 glass-dark rounded-[32px] border border-dashed border-white/10 text-center">
             <p className="text-[10px] text-gray-500 font-bold leading-relaxed uppercase tracking-[0.1em]">
               Optimizing interface visuals for a modern, high-tech experience.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
