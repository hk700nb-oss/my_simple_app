
import React, { useState, useEffect } from 'react';
import { UserSettings, EarningState } from './types';
import { calculateCurrentEarnings } from './utils/calculations';
import NumberTicker from './components/NumberTicker';
import SettingsModal from './components/SettingsModal';
import { Settings as SettingsIcon, Coffee, Briefcase, Zap, Moon, Sun, Info, Clock, Calendar, TrendingUp } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>({
    monthlySalary: 15000,
    workingDaysPerMonth: 22,
    workingHoursPerDay: 8,
    payDay: 1,
  });

  const [earnings, setEarnings] = useState<EarningState>(() => calculateCurrentEarnings(settings));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [aiTip, setAiTip] = useState<string>("");
  const [isLoadingTip, setIsLoadingTip] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      setEarnings(calculateCurrentEarnings(settings));
    }, 1000);
    return () => clearInterval(timer);
  }, [settings]);

  useEffect(() => {
    const fetchAiTip = async () => {
      if (!process.env.API_KEY) return;
      setIsLoadingTip(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: "Provide a very short, inspirational one-sentence tip about productivity or wealth management.",
        });
        setAiTip(response.text || "");
      } catch (e) {
        console.error("AI Tip fetch failed", e);
      } finally {
        setIsLoadingTip(false);
      }
    };
    fetchAiTip();
  }, []);

  const getStatusDisplay = () => {
    switch (earnings.status) {
      case 'pending': return { label: 'Waiting for shift', icon: <Moon className="w-4 h-4" />, color: 'text-amber-400' };
      case 'working': return { label: 'Money flowing', icon: <Zap className="w-4 h-4 animate-pulse" />, color: 'text-emerald-400' };
      case 'break': return { label: 'Lunch Break', icon: <Coffee className="w-4 h-4" />, color: 'text-blue-400' };
      case 'finished': return { label: 'Workday Finished', icon: <Sun className="w-4 h-4" />, color: 'text-slate-400' };
    }
  };

  const status = getStatusDisplay();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />

      <header className="w-full max-w-6xl flex items-center justify-between mb-8 z-10 px-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg shadow-lg">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">SalaryStream</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Precision Cycle Tracker</p>
          </div>
        </div>
        
        <button onClick={() => setIsModalOpen(true)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all text-slate-300">
          <SettingsIcon className="w-6 h-6" />
        </button>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 z-10">
        {/* Card 1: Daily Working Earnings */}
        <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Zap className="w-24 h-24 text-emerald-400" />
          </div>
          <NumberTicker label="Earning Today" value={earnings.dailyTotal} decimals={4} />
          <div className={`mt-6 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 ${status.color}`}>
            {status.icon}
            <span className="text-sm font-bold uppercase tracking-wide">{status.label}</span>
          </div>
        </div>

        {/* Card 2: 24/7 Pay Cycle Accumulation */}
        <div className="glass-card rounded-3xl p-8 border-t-4 border-t-purple-500 flex flex-col items-center justify-center relative overflow-hidden group bg-purple-500/5">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Clock className="w-24 h-24 text-purple-400" />
          </div>
          <NumberTicker label="Pay Cycle Total (24/7)" value={earnings.calendarMonthlyTotal} decimals={4} currencySymbol="¥" />
          <div className="mt-6 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-purple-400">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-bold uppercase tracking-wide">Cycle Start: {settings.payDay}th</span>
            </div>
            <div className="w-32 h-1 bg-slate-800 rounded-full mt-1">
              <div 
                className="h-full bg-purple-500 transition-all duration-1000" 
                style={{ width: `${earnings.cycleProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Monthly Working Accumulated */}
        <div className="glass-card rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase className="w-24 h-24 text-blue-400" />
          </div>
          <NumberTicker label="Working Days Total" value={earnings.monthlyTotal} decimals={2} />
          <div className="mt-6 text-slate-400 text-sm font-medium">
            Based on {settings.workingDaysPerMonth} working days
          </div>
        </div>

        {/* Info Banner */}
        <div className="lg:col-span-3 glass-card rounded-3xl p-6 border-l-4 border-l-indigo-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-indigo-400 mb-1">
                <Info className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Live Valuation</span>
              </div>
              <p className="text-slate-300">
                Cycle Rate: <span className="text-purple-400 font-bold">¥{earnings.calendarSecondRate.toFixed(6)}</span>/s 
                <span className="mx-2 text-slate-600">|</span> 
                Working Rate: <span className="text-emerald-400 font-bold">¥{earnings.currentSecondRate.toFixed(4)}</span>/s
              </p>
            </div>
            <div className="flex-1 md:border-l md:border-white/10 md:pl-6">
              <div className="flex items-center gap-2 text-amber-400 mb-1">
                <Zap className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">AI Insight</span>
              </div>
              <p className="text-slate-400 text-sm italic leading-relaxed">
                 "{aiTip || "Financial freedom is available to those who learn about it and work for it."}"
              </p>
            </div>
          </div>
        </div>
      </main>

      <div className="w-full max-w-6xl mt-8 px-4 z-10">
        <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase mb-2">
          <span>09:00 SHIFT START</span>
          <span className="text-slate-400">12:00 LUNCH 13:00</span>
          <span>SYSTEM TIME: {currentTime.toLocaleTimeString()}</span>
        </div>
        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5 flex">
          <div className="h-full bg-indigo-500 transition-all duration-1000 shadow-[0_0_10px_rgba(99,102,241,0.5)]" style={{ width: `${Math.min(100, (earnings.dailyTotal / (settings.workingHoursPerDay * (settings.monthlySalary / (settings.workingDaysPerMonth * settings.workingHoursPerDay)))) * 100)}%` }} />
        </div>
      </div>

      <SettingsModal settings={settings} onUpdate={setSettings} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      
      <footer className="mt-12 text-slate-600 text-xs text-center z-10">
        <p>© 2024 SalaryStream Pro • Precision Time-Value Tracking</p>
      </footer>
    </div>
  );
};

export default App;
