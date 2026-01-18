
import React, { useState, useRef, useMemo } from 'react';
import { Camera, Search, Plus, UtensilsCrossed, Trash2, Loader2, Mic, Store, ChevronRight, ScanLine, X, Calendar as CalendarIcon, ChevronLeft, Zap } from 'lucide-react';
import { FoodItem, AppState } from '../types';
import { analyzeFoodImage, searchRestaurantFood } from '../services/geminiService';

interface FoodTrackerProps {
  state: AppState;
  addFood: (food: Omit<FoodItem, 'id' | 'timestamp'>, timestamp?: number) => void;
  removeFood: (id: string) => void;
}

const FoodTracker: React.FC<FoodTrackerProps> = ({ state, addFood, removeFood }) => {
  const [activeSubTab, setActiveSubTab] = useState<'log' | 'search' | 'restaurants' | 'camera'>('log');
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calendarDays = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d;
    }).reverse();
  }, []);

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const filteredLogs = useMemo(() => {
    return state.foodLogs.filter(log => isSameDay(new Date(log.timestamp), selectedDate));
  }, [state.foodLogs, selectedDate]);

  const dailyCalories = filteredLogs.reduce((acc, curr) => acc + curr.calories, 0);

  const startCamera = async () => {
    setActiveSubTab('camera');
    setCameraError(null);
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err: any) {
      setCameraError(err.message || "Could not access camera device.");
    }
  };

  const closeCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setActiveSubTab('log');
  };

  const captureImage = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsScanning(true);
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context?.drawImage(videoRef.current, 0, 0);
    const base64Data = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
    try {
      const results = await analyzeFoodImage(base64Data);
      setSearchResults(results);
      setActiveSubTab('search');
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
      closeCamera();
    }
  };

  const handleRestaurantSearch = async () => {
    if (!restaurantName || !searchQuery) return;
    setIsSearching(true);
    try {
      const results = await searchRestaurantFood(restaurantName, searchQuery);
      setSearchResults(results);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddFoodOnSelectedDate = (item: Omit<FoodItem, 'id' | 'timestamp'>) => {
    const now = new Date();
    let timestamp = selectedDate.getTime();
    if (isSameDay(selectedDate, now)) {
      timestamp = now.getTime();
    } else {
      const logDate = new Date(selectedDate);
      logDate.setHours(12, 0, 0, 0);
      timestamp = logDate.getTime();
    }
    addFood(item, timestamp);
    setActiveSubTab('log');
  };

  return (
    <div className="space-y-8 pb-24 animate-in fade-in duration-700">
      {/* Date HUD */}
      <div className="glass rounded-[40px] p-6 border-b-2 border-b-cyan-500/20">
        <div className="flex items-center gap-3 mb-6 px-2">
          <CalendarIcon className="text-cyan-400" size={16} />
          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400">Select Date</h4>
        </div>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 px-1">
          {calendarDays.map((date, i) => {
            const isSelected = isSameDay(date, selectedDate);
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center min-w-[60px] py-5 rounded-3xl transition-all duration-500 ${
                  isSelected 
                    ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.4)] scale-110' 
                    : 'bg-white/5 text-gray-500 hover:bg-white/10'
                }`}
              >
                <span className="text-[8px] font-black uppercase mb-1 tracking-tighter">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-xl font-black">{date.getDate()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode HUD Toggle */}
      <div className="flex glass p-2 rounded-[28px] border border-white/5 gap-2">
        {[
          { id: 'log', label: 'Journal', icon: <UtensilsCrossed size={16} /> },
          { id: 'search', label: 'Search', icon: <Search size={16} /> },
          { id: 'restaurants', label: 'Restaurants', icon: <Store size={16} /> },
          { id: 'camera', label: 'Camera', icon: <ScanLine size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => tab.id === 'camera' ? startCamera() : setActiveSubTab(tab.id as any)}
            className={`flex-1 py-4 px-2 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-500 ${
              activeSubTab === tab.id 
                ? 'text-cyan-400 bg-cyan-400/10 border border-cyan-400/20' 
                : 'text-gray-500 hover:text-white'
            }`}
          >
            {tab.icon}
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {activeSubTab === 'log' && (
          <div className="space-y-8">
            <header className="flex justify-between items-end px-4">
              <div>
                <h3 className="text-3xl font-black text-white tracking-tighter uppercase">
                  {isSameDay(selectedDate, new Date()) ? 'Food Journal' : selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
                </h3>
                <p className="text-cyan-400/40 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Daily Food Logs</p>
              </div>
              <div className="text-right">
                <span className="text-4xl font-black text-white">{dailyCalories}</span>
                <span className="text-[10px] font-black uppercase ml-2 text-cyan-400 tracking-widest">Kcal</span>
              </div>
            </header>
            
            {filteredLogs.length === 0 ? (
              <div className="glass-dark rounded-[56px] p-20 text-center border border-white/5 flex flex-col items-center">
                <div className="w-20 h-20 rounded-full glass flex items-center justify-center text-white/10 mb-8 border border-white/5">
                  <UtensilsCrossed size={32} />
                </div>
                <h4 className="text-xl font-black text-white mb-2">Empty Journal</h4>
                <p className="text-gray-500 text-sm font-medium">Log your meals to start tracking progress.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredLogs.map(log => (
                  <div key={log.id} className="glass p-6 rounded-[32px] border border-white/5 flex items-center justify-between group hover:border-cyan-500/30 transition-all duration-500">
                    <div>
                      <h4 className="font-black text-white text-xl tracking-tight leading-none mb-2">{log.name}</h4>
                      <div className="flex gap-4">
                        <span className="text-[9px] font-black uppercase text-cyan-400/80">P: {log.protein}g</span>
                        <span className="text-[9px] font-black uppercase text-green-400/80">C: {log.carbs}g</span>
                        {log.restaurant && <span className="text-[9px] font-black uppercase text-gray-500 italic">@ {log.restaurant}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-black text-white text-xl">{log.calories} <span className="text-[10px] text-gray-500 uppercase font-black">kcal</span></p>
                      </div>
                      <button 
                        onClick={() => removeFood(log.id)}
                        className="p-4 bg-white/5 text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all duration-300"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'search' && (
          <div className="space-y-8">
            <div className="relative group">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-cyan-400" size={24} />
              <input 
                type="text" 
                placeholder="Search food database..."
                className="w-full glass pl-20 pr-8 py-8 rounded-[40px] border border-white/10 focus:ring-4 focus:ring-cyan-500/10 focus:outline-none text-xl font-black tracking-tight"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="grid gap-4">
              {searchResults.map((item, idx) => (
                <div key={idx} className="glass-dark p-8 rounded-[40px] border border-white/5 flex items-center justify-between animate-in slide-in-from-bottom-4 duration-500">
                  <div>
                    <h4 className="font-black text-white text-2xl tracking-tighter mb-2">{item.name}</h4>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Prot: {item.protein}g | Carb: {item.carbs}g | Fat: {item.fats}g</p>
                  </div>
                  <button 
                    onClick={() => handleAddFoodOnSelectedDate(item)}
                    className="bg-cyan-500 text-black px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.4)] active:scale-95 transition-all"
                  >
                    + {item.calories}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'restaurants' && (
          <div className="space-y-8">
             <div className="glass rounded-[56px] p-12 relative overflow-hidden border-l-4 border-l-cyan-500">
               <Store className="absolute -right-12 -bottom-12 opacity-5 text-cyan-400" size={240} />
               <h3 className="text-4xl font-black text-white tracking-tighter leading-none mb-3 uppercase">RESTAURANT MENUS</h3>
               <p className="text-cyan-400/60 text-xs font-black uppercase tracking-[0.4em]">Browse Local & National Menus</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <input 
                 type="text" 
                 placeholder="ESTABLISHMENT NAME"
                 className="w-full glass px-8 py-6 rounded-3xl font-black text-sm uppercase tracking-widest"
                 value={restaurantName}
                 onChange={(e) => setRestaurantName(e.target.value)}
               />
               <div className="relative">
                 <input 
                   type="text" 
                   placeholder="SEARCH ITEM"
                   className="w-full glass px-8 py-6 rounded-3xl font-black text-sm uppercase tracking-widest"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                 />
                 <button 
                   onClick={handleRestaurantSearch}
                   disabled={isSearching}
                   className="absolute right-3 top-3 bottom-3 bg-cyan-500 text-black px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50"
                 >
                   {isSearching ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                 </button>
               </div>
             </div>

            <div className="grid gap-4 mt-8">
              {searchResults.map((item, idx) => (
                <div key={idx} className="glass p-8 rounded-[40px] border border-white/5 flex items-center justify-between">
                  <div>
                    <h4 className="font-black text-white text-xl tracking-tight leading-none mb-2">{item.name}</h4>
                    <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">{restaurantName}</span>
                  </div>
                  <button 
                    onClick={() => handleAddFoodOnSelectedDate({ ...item, restaurant: restaurantName })}
                    className="bg-white/10 text-white px-8 py-4 rounded-2xl font-black text-xs"
                  >
                    + {item.calories}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'camera' && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col pt-safe">
            <div className="flex justify-between items-center p-8 text-white absolute top-0 left-0 right-0 z-10">
               <button onClick={closeCamera} className="p-4 glass rounded-full border border-white/10">
                  <X size={24} />
               </button>
               <h3 className="font-black uppercase tracking-[0.5em] text-xs text-cyan-400">CAMERA SCANNER</h3>
               <div className="w-12 h-12" />
            </div>

            <div className="flex-1 relative overflow-hidden flex items-center justify-center">
               {cameraError ? (
                 <div className="p-10 text-center text-white space-y-6">
                    <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
                       <X size={32} />
                    </div>
                    <h4 className="text-2xl font-black uppercase tracking-widest">CAMERA OFFLINE</h4>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">{cameraError}</p>
                    <button onClick={startCamera} className="bg-cyan-500 text-black px-10 py-4 rounded-3xl font-black">REBOOT CAMERA</button>
                 </div>
               ) : (
                 <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale contrast-125 opacity-70" />
               )}
               <canvas ref={canvasRef} className="hidden" />
               
               {!cameraError && (
                 <div className="absolute inset-0 border-[60px] border-black/80 pointer-events-none">
                   <div className="w-full h-full border border-cyan-500/30 rounded-[60px] relative">
                      <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400 -mt-px -ml-px rounded-tl-3xl shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                      <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-400 -mt-px -mr-px rounded-tr-3xl shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-cyan-400 -mb-px -ml-px rounded-bl-3xl shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400 -mb-px -mr-px rounded-br-3xl shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                      
                      <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/20 animate-pulse"></div>
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-400/20 animate-pulse"></div>
                   </div>
                 </div>
               )}

               {isScanning && (
                <div className="absolute inset-0 glass-dark backdrop-blur-3xl flex flex-col items-center justify-center text-white p-12 text-center">
                  <div className="w-24 h-24 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin mb-10 shadow-[0_0_30px_rgba(34,211,238,0.3)]" />
                  <h4 className="text-4xl font-black mb-4 uppercase tracking-tighter">SCANNING FOOD</h4>
                  <p className="text-cyan-400 font-black uppercase tracking-[0.4em] text-xs">AI Portion Estimation...</p>
                </div>
               )}
            </div>
            
            {!cameraError && (
              <div className="p-12 pb-24 bg-black flex justify-center">
                <button 
                  onClick={captureImage}
                  disabled={isScanning}
                  className="w-24 h-24 rounded-full border-2 border-white/20 flex items-center justify-center group active:scale-90 transition-all shadow-[0_0_30px_rgba(255,255,255,0.05)]"
                >
                  <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center group-hover:bg-cyan-500 transition-all duration-500">
                     <Camera size={32} className="text-white group-hover:text-black" />
                  </div>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodTracker;
