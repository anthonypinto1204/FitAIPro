
import React, { useState, useEffect } from 'react';
import { Plus, Play, Edit3, Trash2, Info, CheckCircle2, Dumbbell, Sparkles, Loader2, Save, X, ChevronRight, HelpCircle, ExternalLink, Search, Filter, Timer, Youtube, List, Globe, PlusCircle, LayoutGrid, Award, Zap, Activity, Power } from 'lucide-react';
import { AppState, Routine, Exercise, ActiveWorkoutSession, Difficulty } from '../types';
import { DAYS_OF_WEEK, EXERCISE_LIBRARY, MUSCLE_GROUPS, DIFFICULTIES } from '../constants';
import { generateWorkoutRoutine, searchExerciseDatabase } from '../services/geminiService';

interface WorkoutTrackerProps {
  state: AppState;
  saveRoutine: (routine: Routine) => void;
  deleteRoutine: (id: string) => void;
  startSession: (routineId: string, dayName: string) => void;
  updateSession: (session: ActiveWorkoutSession) => void;
  finishSession: () => void;
  toggleRoutineActive: (id: string) => void;
}

const WorkoutTracker: React.FC<WorkoutTrackerProps> = ({ state, saveRoutine, deleteRoutine, startSession, updateSession, finishSession, toggleRoutineActive }) => {
  const [view, setView] = useState<'all' | 'edit' | 'active' | 'generate'>(state.activeSession ? 'active' : 'all');
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSearchingGlobal, setIsSearchingGlobal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState<Exercise | null>(null);
  const [showSearchModal, setShowSearchModal] = useState<{ day: string } | null>(null);
  const [showCustomModal, setShowCustomModal] = useState<{ day: string } | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [genLevel, setGenLevel] = useState('Beginner');
  const [genGoal, setGenGoal] = useState('Build Muscle');

  const [customEx, setCustomEx] = useState<{ name: string; muscles: string[]; instructions: string; difficulty: Difficulty }>({ 
    name: '', 
    muscles: [], 
    instructions: '',
    difficulty: 'Beginner'
  });

  const { routines, activeSession } = state;

  const handleCreateNew = () => {
    const newRoutine: Routine = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Custom Workout Routine',
      description: 'Personal training sequence',
      days: DAYS_OF_WEEK.reduce((acc, day) => ({ ...acc, [day]: [] }), {}),
      active: false
    };
    setEditingRoutine(newRoutine);
    setView('edit');
  };

  const handleEditRoutine = (routine: Routine) => {
    setEditingRoutine(JSON.parse(JSON.stringify(routine)));
    setView('edit');
  };

  const filteredLibrary = EXERCISE_LIBRARY.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMuscle = !selectedMuscle || ex.muscles.includes(selectedMuscle);
    const matchesDifficulty = !selectedDifficulty || ex.difficulty === selectedDifficulty;
    return matchesSearch && matchesMuscle && matchesDifficulty;
  });

  const handleGlobalSearch = async () => {
    if (!searchQuery || !showSearchModal) return;
    setIsSearchingGlobal(true);
    try {
      const data = await searchExerciseDatabase(searchQuery);
      if (data && data.name) {
        addExerciseToRoutine({ ...data, difficulty: data.difficulty || 'Intermediate' }, showSearchModal.day);
      }
    } finally {
      setIsSearchingGlobal(false);
    }
  };

  const addExerciseToRoutine = (libraryEx: any, day: string) => {
    if (!editingRoutine) return;
    const newEx: Exercise = {
      id: Math.random().toString(),
      name: libraryEx.name,
      muscles: libraryEx.muscles,
      difficulty: libraryEx.difficulty || 'Beginner',
      restSeconds: 60,
      instructions: libraryEx.instructions,
      videoUrl: libraryEx.videoUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(libraryEx.name)}+workout+guide`,
      sets: Array.from({ length: libraryEx.sets || 3 }, () => ({ weight: 0, reps: 10, completed: false }))
    };
    const newDays = { ...editingRoutine.days };
    newDays[day] = [...(newDays[day] || []), newEx];
    setEditingRoutine({ ...editingRoutine, days: newDays });
    setShowSearchModal(null);
    setShowCustomModal(null);
    setSearchQuery('');
    setSelectedMuscle(null);
    setSelectedDifficulty(null);
  };

  const handleCreateCustom = () => {
    if (!customEx.name || !showCustomModal) return;
    addExerciseToRoutine(customEx, showCustomModal.day);
    setCustomEx({ name: '', muscles: [], instructions: '', difficulty: 'Beginner' });
  };

  const handleAIAutoGenerate = async () => {
    setIsGenerating(true);
    try {
      const data = await generateWorkoutRoutine(genGoal, genLevel, ['Full Body']);
      const newRoutine: Routine = {
        id: Math.random().toString(36).substr(2, 9),
        name: data.name || 'AI Generated Plan',
        description: data.description || 'Optimized training plan',
        days: data.days,
        active: false
      };
      saveRoutine(newRoutine);
      setView('all');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleSetCompletion = (exerciseIdx: number, setIdx: number) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    newSession.exercises[exerciseIdx].sets[setIdx].completed = !newSession.exercises[exerciseIdx].sets[setIdx].completed;
    updateSession(newSession);
  };

  const updateSetWeight = (exerciseIdx: number, setIdx: number, weight: number) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    newSession.exercises[exerciseIdx].sets[setIdx].weight = weight;
    updateSession(newSession);
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'Beginner': return 'text-green-400 border-green-400/30';
      case 'Intermediate': return 'text-cyan-400 border-cyan-400/30';
      case 'Expert': return 'text-red-400 border-red-400/30';
      default: return 'text-gray-400 border-white/10';
    }
  };

  return (
    <div className="space-y-10 pb-24 animate-in fade-in duration-700">
      <div className="flex glass p-2 rounded-[32px] border border-white/5 gap-2">
        <button onClick={() => setView('all')} className={`flex-1 py-4 px-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${view === 'all' || view === 'edit' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'text-gray-500 hover:text-white'}`}>Plans</button>
        <button onClick={() => setView('active')} className={`flex-1 py-4 px-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${view === 'active' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'text-gray-500 hover:text-white'}`}>{activeSession ? 'Active' : 'Tracker'}</button>
        <button onClick={() => setView('generate')} className={`flex-1 py-4 px-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${view === 'generate' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'text-gray-500 hover:text-white'}`}>AI Lab</button>
      </div>

      {view === 'all' && (
        <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-700">
          <div className="flex justify-between items-end px-4">
            <div>
              <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">WORKOUT ROUTINES</h3>
              <p className="text-cyan-400/40 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Saved Workout Plans</p>
            </div>
            <button onClick={handleCreateNew} className="w-14 h-14 glass-dark text-cyan-400 rounded-3xl border border-cyan-400/20 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.1)] hover:scale-110 active:scale-95 transition-all">
              <Plus size={24} strokeWidth={3} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {routines.length === 0 ? (
              <div className="glass rounded-[56px] p-24 text-center border border-dashed border-white/10">
                <Dumbbell className="mx-auto text-white/5 mb-8" size={80} />
                <h4 className="text-2xl font-black text-white mb-3 tracking-tight">NO ROUTINES</h4>
                <p className="text-gray-500 font-medium mb-10 max-w-xs mx-auto">Build your first workout routine or use the AI generator.</p>
                <button onClick={() => setView('generate')} className="bg-cyan-500 text-black px-12 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.3)]">AI GENERATOR</button>
              </div>
            ) : routines.map(routine => (
              <div key={routine.id} className={`glass rounded-[48px] p-10 border transition-all duration-700 ${routine.active ? 'border-cyan-500/50 shadow-[0_0_30px_rgba(34,211,238,0.1)]' : 'border-white/5'}`}>
                <div className="flex justify-between items-start mb-10">
                  <div className="flex items-center gap-4">
                    {routine.active && <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_#22d3ee]"></div>}
                    <div>
                      <h4 className="text-3xl font-black text-white tracking-tighter leading-none mb-2">{routine.name}</h4>
                      <p className="text-[10px] text-cyan-400/40 font-black uppercase tracking-[0.3em]">{routine.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => toggleRoutineActive(routine.id)} 
                      className={`p-4 glass rounded-2xl transition-all duration-300 ${routine.active ? 'text-cyan-400 bg-cyan-400/10' : 'text-gray-500 hover:text-white'}`}
                      title={routine.active ? "Active" : "Set Active"}
                    >
                      <Power size={20} />
                    </button>
                    <button onClick={() => handleEditRoutine(routine)} className="p-4 glass rounded-2xl text-gray-500 hover:text-cyan-400 transition-all duration-300"><Edit3 size={20} /></button>
                    <button onClick={() => deleteRoutine(routine.id)} className="p-4 glass rounded-2xl text-red-400/40 hover:text-red-500 transition-all duration-300"><Trash2 size={20} /></button>
                  </div>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
                  {DAYS_OF_WEEK.map(day => (
                    <button key={day} onClick={() => startSession(routine.id, day)} className="flex flex-col items-center p-4 glass-dark rounded-[24px] hover:bg-cyan-500 hover:text-black transition-all duration-500 group/day">
                      <span className="text-[9px] uppercase font-black text-gray-500 group-hover/day:text-black/40 mb-2">{day.substring(0, 3)}</span>
                      <span className="text-xl font-black">{routine.days[day]?.length || 0}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'edit' && editingRoutine && (
        <div className="space-y-10 animate-in slide-in-from-right-8 duration-700">
          <div className="flex items-center gap-6 px-4">
            <button onClick={() => setView('all')} className="p-4 glass rounded-full text-gray-500 border border-white/5"><X size={20} /></button>
            <h3 className="text-3xl font-black text-white tracking-tighter uppercase">EDIT ROUTINE</h3>
          </div>

          <div className="glass rounded-[56px] p-10 space-y-10 border border-white/5">
            <div className="space-y-6">
              <input className="w-full text-4xl font-black text-white focus:outline-none bg-transparent border-b-2 border-transparent focus:border-cyan-500 py-4 transition-all tracking-tighter" placeholder="Routine Name" value={editingRoutine.name} onChange={(e) => setEditingRoutine({ ...editingRoutine, name: e.target.value })} />
              <input className="w-full text-gray-500 font-bold uppercase tracking-[0.2em] text-[10px] focus:outline-none bg-transparent" placeholder="Routine focus..." value={editingRoutine.description} onChange={(e) => setEditingRoutine({ ...editingRoutine, description: e.target.value })} />
            </div>

            <div className="space-y-12 mt-12">
              {DAYS_OF_WEEK.map(day => (
                <div key={day} className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h4 className="font-black text-xl text-white uppercase tracking-tighter">{day}</h4>
                    <button onClick={() => setShowSearchModal({ day })} className="text-cyan-400 bg-cyan-400/10 px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-cyan-500 hover:text-black transition-all">+ Add Exercise</button>
                  </div>
                  <div className="grid gap-6">
                    {(editingRoutine.days[day] || []).map((ex, idx) => (
                      <div key={ex.id} className="glass-dark p-8 rounded-[40px] border border-white/5 space-y-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 mr-4">
                            <input className="bg-transparent font-black text-white focus:outline-none text-2xl tracking-tighter block w-full" value={ex.name} onChange={(e) => {
                              const newDays = { ...editingRoutine.days };
                              newDays[day][idx].name = e.target.value;
                              setEditingRoutine({ ...editingRoutine, days: newDays });
                            }} />
                            <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-[9px] font-black uppercase tracking-[0.2em] ${getDifficultyColor(ex.difficulty)}`}>
                              <Award size={10} /> {ex.difficulty}
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button onClick={() => setShowHelpModal(ex)} className="p-3 glass rounded-2xl text-gray-500 hover:text-cyan-400"><HelpCircle size={20} /></button>
                            <button onClick={() => {
                              const newDays = { ...editingRoutine.days };
                              newDays[day].splice(idx, 1);
                              setEditingRoutine({ ...editingRoutine, days: newDays });
                            }} className="p-3 glass rounded-2xl text-red-400/30 hover:text-red-500"><Trash2 size={20} /></button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 pt-6 border-t border-white/5">
                          <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Sets</label>
                            <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
                              <button onClick={() => {
                                const newDays = { ...editingRoutine.days };
                                if (newDays[day][idx].sets.length > 1) newDays[day][idx].sets.pop();
                                setEditingRoutine({ ...editingRoutine, days: newDays });
                              }} className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center font-bold text-gray-400">-</button>
                              <span className="font-black text-white text-lg flex-1 text-center">{ex.sets.length}</span>
                              <button onClick={() => {
                                const newDays = { ...editingRoutine.days };
                                newDays[day][idx].sets.push({ weight: 0, reps: 10, completed: false });
                                setEditingRoutine({ ...editingRoutine, days: newDays });
                              }} className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center font-bold text-gray-400">+</button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Rest Time (Sec)</label>
                            <input type="number" className="w-full glass border border-white/10 rounded-2xl px-5 py-4 font-black text-lg text-white" value={ex.restSeconds} onChange={(e) => {
                              const newDays = { ...editingRoutine.days };
                              newDays[day][idx].restSeconds = parseInt(e.target.value) || 0;
                              setEditingRoutine({ ...editingRoutine, days: newDays });
                            }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => { saveRoutine(editingRoutine); setView('all'); }} className="fixed bottom-24 left-8 right-8 md:static w-full bg-cyan-500 text-black py-6 rounded-[32px] font-black text-xl shadow-[0_0_30px_rgba(34,211,238,0.3)] z-40 uppercase tracking-widest">Save Routine</button>
          </div>
        </div>
      )}

      {view === 'active' && (
        <div className="space-y-10 animate-in fade-in duration-700">
          {!activeSession ? (
            <div className="glass rounded-[56px] p-24 text-center border border-white/5 flex flex-col items-center">
              <div className="w-32 h-32 rounded-[40px] glass flex items-center justify-center text-cyan-400 mb-10 border border-cyan-400/20 shadow-[0_0_30px_rgba(34,211,238,0.2)] animate-pulse-glow">
                <Play size={64} strokeWidth={2.5} className="ml-2" />
              </div>
              <h3 className="text-4xl font-black text-white mb-4 tracking-tighter uppercase">NO ACTIVE WORKOUT</h3>
              <p className="text-gray-500 font-medium mb-12 max-w-sm mx-auto leading-relaxed">System ready for workout tracking. Select a routine from your plans to start.</p>
              <button onClick={() => setView('all')} className="w-full max-w-xs bg-white/5 border border-white/10 text-white py-6 rounded-[32px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Select Routine</button>
            </div>
          ) : (
            <div className="space-y-10 pb-24">
              <div className="glass-dark rounded-[56px] p-12 text-white shadow-2xl border border-white/5 relative overflow-hidden border-b-4 border-b-cyan-500">
                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                   <Activity size={160} className="text-cyan-400" />
                </div>
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div>
                    <span className="text-cyan-400 text-[10px] font-black uppercase tracking-[0.5em]">{activeSession.dayName}</span>
                    <h2 className="text-5xl font-black mt-2 tracking-tighter uppercase leading-none">WORKOUT IN PROGRESS</h2>
                  </div>
                  <button onClick={finishSession} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/30 px-8 py-4 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all">Finish Session</button>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-cyan-500 w-[45%] animate-pulse" />
                </div>
              </div>
              
              <div className="space-y-8">
                {activeSession.exercises.map((ex, exIdx) => (
                  <div key={ex.id} className="glass rounded-[48px] p-10 border border-white/5 group relative overflow-hidden">
                    <div className="flex justify-between items-center mb-10">
                      <div>
                        <h4 className="text-3xl font-black text-white tracking-tighter leading-none mb-4">{ex.name}</h4>
                        <div className="flex gap-3">
                          <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-xl border ${getDifficultyColor(ex.difficulty)}`}>{ex.difficulty}</span>
                          <span className="text-[9px] font-black uppercase text-cyan-400 bg-cyan-400/5 px-3 py-1 rounded-xl border border-cyan-400/10">Rest: {ex.restSeconds}s</span>
                        </div>
                      </div>
                      <button onClick={() => setShowHelpModal(ex)} className="w-16 h-16 glass rounded-3xl flex items-center justify-center text-gray-500 hover:text-cyan-400 transition-all duration-300"><HelpCircle size={28} /></button>
                    </div>
                    <div className="space-y-4">
                      {ex.sets.map((set, setIdx) => (
                        <div key={setIdx} className={`flex items-center gap-6 p-6 rounded-[32px] transition-all duration-700 ${set.completed ? 'bg-cyan-500/5 border border-cyan-500/30 opacity-40' : 'bg-white/5 border border-white/10'}`}>
                          <div className="w-12 h-12 rounded-2xl glass border border-white/10 flex items-center justify-center font-black text-gray-500">{setIdx + 1}</div>
                          <div className="flex-1 flex gap-10">
                            <div className="flex flex-col">
                              <span className="text-[9px] text-cyan-400/40 font-black uppercase tracking-widest mb-1">Weight (Lbs)</span>
                              <input type="number" className="bg-transparent font-black text-3xl text-white focus:outline-none w-24 tracking-tighter" value={set.weight} onChange={(e) => updateSetWeight(exIdx, setIdx, parseFloat(e.target.value) || 0)} />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[9px] text-cyan-400/40 font-black uppercase tracking-widest mb-1">Reps</span>
                              <span className="font-black text-3xl text-white tracking-tighter">{set.reps}</span>
                            </div>
                          </div>
                          <button onClick={() => toggleSetCompletion(exIdx, setIdx)} className={`w-16 h-16 rounded-[24px] transition-all duration-500 flex items-center justify-center shadow-xl ${set.completed ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.5)]' : 'bg-white/5 text-gray-700 border border-white/10'}`}>
                            <CheckCircle2 size={36} strokeWidth={3}/>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Instructional Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/80">
          <div className="glass-dark w-full max-w-xl rounded-[60px] overflow-hidden shadow-[0_0_100px_rgba(34,211,238,0.1)] border border-white/10 animate-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
            <div className="relative h-64 bg-black flex items-center justify-center shrink-0">
               <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black"></div>
               <div className="relative flex flex-col items-center gap-4 group">
                 <div className="w-20 h-20 glass rounded-full flex items-center justify-center text-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
                   <Play size={40} className="ml-1 fill-cyan-400" />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Visual Guide</span>
               </div>
               <button onClick={() => setShowHelpModal(null)} className="absolute top-8 right-8 w-14 h-14 glass-dark rounded-full flex items-center justify-center text-white/50 hover:text-white border border-white/10 transition-all"><X size={28} /></button>
            </div>
            <div className="p-12 space-y-10 overflow-y-auto no-scrollbar">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h3 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">{showHelpModal.name}</h3>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-2xl border ${getDifficultyColor(showHelpModal.difficulty)}`}>{showHelpModal.difficulty}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {showHelpModal.muscles.map(m => (<span key={m} className="bg-cyan-500/10 text-cyan-400 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest">{m}</span>))}
                </div>
              </div>
              <div className="space-y-8">
                <div className="flex items-center gap-3 text-cyan-500 font-black uppercase text-[10px] tracking-[0.4em]"><List size={16} /> Instructions</div>
                <div className="space-y-6">
                  {showHelpModal.instructions?.split('. ').map((step, i) => (
                    <div key={i} className="flex gap-6 p-6 glass rounded-3xl border border-white/5">
                      <span className="text-xl font-black text-cyan-500 leading-none">0{i + 1}</span>
                      <p className="text-base text-gray-400 font-medium leading-relaxed">{step}.</p>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => setShowHelpModal(null)} className="w-full bg-white/5 text-white py-6 rounded-[32px] font-black text-xs uppercase tracking-widest border border-white/10 hover:bg-white/10 transition-all">Close Guide</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generate UI */}
      {view === 'generate' && (
        <div className="glass rounded-[60px] p-16 border border-white/5 flex flex-col items-center text-center space-y-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.1)_0%,_transparent_70%)]"></div>
          <div className="w-32 h-32 rounded-[40px] bg-cyan-500 flex items-center justify-center text-black shadow-[0_0_50px_rgba(34,211,238,0.4)] rotate-3 animate-pulse-glow relative z-10">
            <Sparkles size={64} strokeWidth={2.5} />
          </div>
          <div className="max-w-sm relative z-10">
            <h3 className="text-4xl font-black text-white mb-4 tracking-tighter uppercase leading-none">AI WORKOUT LAB</h3>
            <p className="text-gray-500 font-medium leading-relaxed italic">"Our AI engine creates the perfect training split based on your biological metrics and fitness goals."</p>
          </div>
          <div className="w-full max-w-md space-y-10 relative z-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-cyan-500/40 uppercase tracking-[0.5em]">Experience Level</label>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map(l => (
                  <button key={l} onClick={() => setGenLevel(l)} className={`py-5 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${genLevel === l ? 'bg-cyan-500 text-black shadow-[0_0_30px_rgba(34,211,238,0.4)]' : 'bg-white/5 text-gray-500 hover:bg-white/10 border border-white/5'}`}>{l}</button>
                ))}
              </div>
            </div>
            <button 
              onClick={handleAIAutoGenerate} 
              disabled={isGenerating} 
              className="w-full bg-white/5 border border-white/10 text-white py-8 rounded-[40px] font-black text-xl shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-6 group hover:border-cyan-500/50"
            >
              {isGenerating ? <Loader2 className="animate-spin text-cyan-500" /> : <Zap size={32} className="text-cyan-400 group-hover:scale-125 transition-transform" />}
              {isGenerating ? 'GENERATING...' : 'CREATE ROUTINE'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkoutTracker;
