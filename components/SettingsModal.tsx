
import React from 'react';
import { UserSettings } from '../types';
import { X, Settings, Wallet, Calendar, Clock, CreditCard } from 'lucide-react';

interface SettingsModalProps {
  settings: UserSettings;
  onUpdate: (settings: UserSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onUpdate, isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let numVal = parseFloat(value) || 0;
    if (name === 'payDay') {
      numVal = Math.min(31, Math.max(1, Math.floor(numVal)));
    }
    onUpdate({ ...settings, [name]: numVal });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Earnings Settings</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Monthly Salary */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
              <Wallet className="w-4 h-4" /> Monthly Base Salary
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">¥</span>
              <input
                type="number"
                name="monthlySalary"
                value={settings.monthlySalary}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. 15000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Working Days */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                <Calendar className="w-4 h-4" /> Working Days
              </label>
              <input
                type="number"
                name="workingDaysPerMonth"
                value={settings.workingDaysPerMonth}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            {/* Pay Day */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
                <CreditCard className="w-4 h-4" /> Pay Day (1-31)
              </label>
              <input
                type="number"
                name="payDay"
                min="1"
                max="31"
                value={settings.payDay}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-2">
              <Clock className="w-4 h-4" /> Working Hours / Day
            </label>
            <input
              type="number"
              name="workingHoursPerDay"
              value={settings.workingHoursPerDay}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <p className="text-xs text-blue-300 leading-relaxed italic">
              * Cycle tracking starts from day {settings.payDay} to next month's {settings.payDay}. 
              Working days calculation remains based on calendar month weekdays.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all active:scale-95"
          >
            Update & Track
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
