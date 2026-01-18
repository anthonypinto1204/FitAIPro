
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import FoodTracker from './components/FoodTracker';
import WorkoutTracker from './components/WorkoutTracker';
import Dynamics from './components/Dynamics';
import Advisor from './components/Advisor';
import Settings from './components/Settings';
import { AppState, UserProfile, FoodItem, Routine, AppSettings, ActiveWorkoutSession, Exercise } from './types';
import { DEFAULT_USER, DEFAULT_SETTINGS } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Persistent State
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('fitai_pro_state');
    if (saved) return JSON.parse(saved);
    return {
      user: DEFAULT_USER,
      foodLogs: [],
      routines: [],
      settings: DEFAULT_SETTINGS,
      activeSession: null
    };
  });

  useEffect(() => {
    localStorage.setItem('fitai_pro_state', JSON.stringify(state));
  }, [state]);

  const addFood = (item: Omit<FoodItem, 'id' | 'timestamp'>, customTimestamp?: number) => {
    const newLog: FoodItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: customTimestamp || Date.now()
    };
    setState(prev => ({ ...prev, foodLogs: [...prev.foodLogs, newLog] }));
  };

  const removeFood = (id: string) => {
    setState(prev => ({ ...prev, foodLogs: prev.foodLogs.filter(f => f.id !== id) }));
  };

  const saveRoutine = (routine: Routine) => {
    setState(prev => {
      const idx = prev.routines.findIndex(r => r.id === routine.id);
      const newRoutines = [...prev.routines];
      if (idx > -1) newRoutines[idx] = routine;
      else newRoutines.push(routine);
      return { ...prev, routines: newRoutines };
    });
  };

  const addExerciseToRoutine = (routineId: string, day: string, exercise: Exercise) => {
    setState(prev => {
      const routines = [...prev.routines];
      const rIdx = routines.findIndex(r => r.id === routineId);
      if (rIdx === -1) return prev;
      
      const routine = { ...routines[rIdx] };
      const days = { ...routine.days };
      days[day] = [...(days[day] || []), exercise];
      routine.days = days;
      routines[rIdx] = routine;
      
      return { ...prev, routines };
    });
  };

  const deleteRoutine = (id: string) => {
    setState(prev => ({ ...prev, routines: prev.routines.filter(r => r.id !== id) }));
  };

  const toggleRoutineActive = (id: string) => {
    setState(prev => ({
      ...prev,
      routines: prev.routines.map(r => ({
        ...r,
        active: r.id === id ? !r.active : false
      }))
    }));
  };

  const startSession = (routineId: string, dayName: string) => {
    const routine = state.routines.find(r => r.id === routineId);
    if (!routine) return;
    const exercises = routine.days[dayName] || [];
    const newSession: ActiveWorkoutSession = {
      routineId,
      dayName,
      startTime: Date.now(),
      exercises: exercises.map(ex => ({
        ...ex,
        sets: Array.from({ length: ex.sets.length || 3 }, () => ({ weight: 0, reps: 10, completed: false }))
      }))
    };
    setState(prev => ({ ...prev, activeSession: newSession }));
    setActiveTab('workouts');
  };

  const updateSession = (session: ActiveWorkoutSession) => {
    setState(prev => ({ ...prev, activeSession: session }));
  };

  const finishSession = () => {
    setState(prev => ({ ...prev, activeSession: null }));
  };

  const updateUser = (user: UserProfile) => setState(prev => ({ ...prev, user }));
  const updateSettings = (settings: AppSettings) => setState(prev => ({ ...prev, settings }));

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard state={state} setActiveTab={setActiveTab} />;
      case 'food': return <FoodTracker state={state} addFood={addFood} removeFood={removeFood} />;
      case 'workouts': return (
        <WorkoutTracker 
          state={state} 
          saveRoutine={saveRoutine} 
          deleteRoutine={deleteRoutine}
          startSession={startSession}
          updateSession={updateSession}
          finishSession={finishSession}
          toggleRoutineActive={toggleRoutineActive}
        />
      );
      case 'dynamics': return <Dynamics state={state} />;
      case 'advisor': return (
        <Advisor 
          state={state} 
          saveRoutine={saveRoutine} 
          addExerciseToRoutine={addExerciseToRoutine} 
        />
      );
      case 'settings': return <Settings user={state.user} settings={state.settings} updateUser={updateUser} updateSettings={updateSettings} />;
      default: return <Dashboard state={state} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <Layout settings={state.settings} activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;
