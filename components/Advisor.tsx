
import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, User, Loader2, Sparkles, Zap, Cpu, Check, X, PlusCircle } from 'lucide-react';
import { AppState, Routine, Exercise } from '../types';
import { getAIAdvisorResponse } from '../services/geminiService';
import { DAYS_OF_WEEK } from '../constants';

interface Proposal {
  type: 'routine' | 'exercise';
  data: any;
  id: string;
}

interface AdvisorProps {
  state: AppState;
  saveRoutine: (routine: Routine) => void;
  addExerciseToRoutine: (routineId: string, day: string, exercise: Exercise) => void;
}

const Advisor: React.FC<AdvisorProps> = ({ state, saveRoutine, addExerciseToRoutine }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text?: string; proposal?: Proposal }[]>([
    { role: 'ai', text: "AI Advisor connected. How can I help you with your fitness journey today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // For exercise proposals
  const [pendingExerciseId, setPendingExerciseId] = useState<string | null>(null);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(state.routines[0]?.id || '');
  const [selectedDay, setSelectedDay] = useState<string>('Monday');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);
    try {
      const result = await getAIAdvisorResponse(userMsg, state);
      
      const newMessages: any[] = [];
      if (result.text) {
        newMessages.push({ role: 'ai', text: result.text });
      }

      if (result.functionCalls) {
        result.functionCalls.forEach((fc: any) => {
          if (fc.name === 'propose_routine') {
            newMessages.push({ 
              role: 'ai', 
              proposal: { type: 'routine', data: fc.args, id: Math.random().toString() } 
            });
          } else if (fc.name === 'propose_exercise') {
            newMessages.push({ 
              role: 'ai', 
              proposal: { type: 'exercise', data: fc.args, id: Math.random().toString() } 
            });
          }
        });
      }

      if (newMessages.length === 0) {
        newMessages.push({ role: 'ai', text: "I'm sorry, I couldn't process that. Try rephrasing!" });
      }

      setMessages(prev => [...prev, ...newMessages]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: "Communication error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const implementRoutine = (proposal: Proposal) => {
    const data = proposal.data;
    const newRoutine: Routine = {
      id: Math.random().toString(36).substr(2, 9),
      name: data.name,
      description: data.description,
      days: data.days,
      active: false
    };
    saveRoutine(newRoutine);
    setMessages(prev => [...prev, { role: 'ai', text: `Successfully implemented routine: ${data.name}. You can view it in the Workout tab.` }]);
  };

  const implementExercise = (proposal: Proposal) => {
    if (!selectedRoutineId || !selectedDay) return;
    const data = proposal.data.exercise;
    const newEx: Exercise = {
      id: Math.random().toString(),
      name: data.name,
      muscles: data.muscles,
      difficulty: data.difficulty || 'Beginner',
      restSeconds: data.restSeconds || 60,
      instructions: data.instructions,
      sets: Array.from({ length: data.sets || 3 }, () => ({ weight: 0, reps: 10, completed: false }))
    };
    addExerciseToRoutine(selectedRoutineId, selectedDay, newEx);
    setPendingExerciseId(null);
    setMessages(prev => [...prev, { role: 'ai', text: `Added ${data.name} to ${state.routines.find(r => r.id === selectedRoutineId)?.name} on ${selectedDay}.` }]);
  };

  return (
    <div className="flex flex-col h-[750px] glass rounded-[56px] border border-white/10 overflow-hidden animate-in fade-in zoom-in-95 duration-700 shadow-[0_0_100px_rgba(34,211,238,0.05)]">
      <div className="bg-black/40 backdrop-blur-3xl p-8 flex items-center gap-6 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent opacity-20"></div>
        <div className="w-16 h-16 rounded-[28px] bg-cyan-500 flex items-center justify-center text-black shadow-[0_0_30px_rgba(34,211,238,0.5)] animate-pulse-glow relative z-10">
          <Cpu size={32} strokeWidth={2.5} />
        </div>
        <div className="relative z-10">
          <h3 className="text-2xl font-black text-white tracking-tighter uppercase leading-none mb-1">AI ADVISOR</h3>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div>
            <p className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.4em]">Advisor Online</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-[radial-gradient(circle_at_top_right,_rgba(34,211,238,0.03)_0%,_transparent_50%)]">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-500`}>
            {m.proposal ? (
              <div className="max-w-[85%] glass-dark p-8 rounded-[40px] border border-cyan-500/30 space-y-6">
                <div className="flex items-center gap-3 text-cyan-400">
                  <Sparkles size={20} />
                  <span className="text-xs font-black uppercase tracking-[0.2em]">New Suggestion</span>
                </div>
                
                {m.proposal.type === 'routine' ? (
                  <div className="space-y-4">
                    <h4 className="text-2xl font-black text-white">{m.proposal.data.name}</h4>
                    <p className="text-sm text-gray-400">{m.proposal.data.description}</p>
                    <button 
                      onClick={() => implementRoutine(m.proposal!)}
                      className="w-full bg-cyan-500 text-black py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center gap-2"
                    >
                      <PlusCircle size={16} /> Implement Routine
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-2xl font-black text-white">{m.proposal.data.exercise.name}</h4>
                      <p className="text-xs text-gray-500 uppercase font-black tracking-widest mt-1">
                        {m.proposal.data.exercise.muscles.join(', ')} • {m.proposal.data.exercise.difficulty}
                      </p>
                    </div>

                    {pendingExerciseId === m.proposal.id ? (
                      <div className="space-y-4 animate-in fade-in duration-300">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Select Routine</label>
                            <select 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-black"
                              value={selectedRoutineId}
                              onChange={(e) => setSelectedRoutineId(e.target.value)}
                            >
                              {state.routines.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Select Day</label>
                            <select 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-black"
                              value={selectedDay}
                              onChange={(e) => setSelectedDay(e.target.value)}
                            >
                              {DAYS_OF_WEEK.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => implementExercise(m.proposal!)}
                            className="flex-1 bg-cyan-500 text-black py-3 rounded-xl font-black text-[10px] uppercase tracking-widest"
                          >
                            Confirm
                          </button>
                          <button 
                            onClick={() => setPendingExerciseId(null)}
                            className="p-3 bg-white/5 text-gray-500 rounded-xl"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setPendingExerciseId(m.proposal!.id);
                          if (!selectedRoutineId && state.routines.length > 0) setSelectedRoutineId(state.routines[0].id);
                        }}
                        className="w-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-cyan-500 hover:text-black transition-all"
                      >
                        Add to Plan
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className={`max-w-[85%] p-6 rounded-[32px] ${
                m.role === 'user' 
                  ? 'bg-cyan-500/10 text-white border border-cyan-500/30 rounded-tr-none shadow-[0_0_30px_rgba(34,211,238,0.05)]' 
                  : 'glass-dark text-gray-300 border border-white/10 rounded-tl-none font-medium leading-relaxed'
              }`}>
                {m.role === 'ai' && <div className="text-[8px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-2">Message</div>}
                <p className="text-base whitespace-pre-wrap">{m.text}</p>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="glass-dark p-6 rounded-[32px] rounded-tl-none flex items-center gap-4 border border-white/5">
              <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-0"></div>
                 <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-100"></div>
                 <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-200"></div>
              </div>
              <span className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.3em] italic">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-black/40 border-t border-white/5">
        <div className="flex gap-4 glass p-2 rounded-[32px] border border-white/10 shadow-xl group focus-within:border-cyan-500/50 transition-all">
          <input 
            type="text"
            className="flex-1 bg-transparent px-6 py-4 focus:outline-none text-white text-lg font-black tracking-tight"
            placeholder="Ask a question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-cyan-500 text-black p-5 rounded-3xl shadow-[0_0_20px_rgba(34,211,238,0.4)] active:scale-90 transition-all disabled:opacity-30 disabled:grayscale"
          >
            <Send size={24} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Advisor;
