
import React, { useState, useEffect } from 'react';
import { Employee, EmployeeType } from '../types';
import { Zap, Coffee, Skull, Trash2, TrendingUp, Star } from 'lucide-react';

interface Props {
  employee: Employee;
  onFire: (id: string) => void;
  onBonus: (id: string) => void;
  onViewProfile: (id: string) => void;
}

export const EmployeeCard: React.FC<Props> = ({ employee, onFire, onBonus, onViewProfile }) => {
  const [showSpeech, setShowSpeech] = useState(false);

  // Randomly trigger speech
  useEffect(() => {
    if (!employee.profile?.motto) return;

    const checkSpeech = () => {
        // 10% chance every 5 seconds to speak if not currently speaking
        if (Math.random() < 0.1 && !showSpeech) {
            setShowSpeech(true);
            // Hide after 4 seconds
            setTimeout(() => setShowSpeech(false), 4000);
        }
    };

    const interval = setInterval(checkSpeech, 5000);
    return () => clearInterval(interval);
  }, [employee.profile?.motto, showSpeech]);

  const getRoleStyle = (type: EmployeeType) => {
    switch (type) {
      case EmployeeType.FOUNDER: return 'bg-purple-900/30 border-purple-500/50';
      case EmployeeType.GENIUS: return 'bg-cyan-900/30 border-cyan-500/50';
      case EmployeeType.SLACKER: return 'bg-orange-900/30 border-orange-500/50';
      default: return 'bg-stone-800 border-stone-600';
    }
  };

  const moraleColor = employee.morale > 70 ? 'bg-green-500' : employee.morale > 30 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className={`relative p-3 border-2 shadow-[4px_4px_0_0_rgba(0,0,0,0.8)] mb-4 flex flex-col transition-all ${getRoleStyle(employee.type)}`}>
      {employee.isFounder && (
        <div className="absolute -top-1 -right-1 bg-yellow-400 text-black p-1 border border-black z-10 shadow-sm">
          <Star size={10} fill="black" />
        </div>
      )}
      
      {/* Speech Bubble Overlay */}
      {showSpeech && employee.profile?.motto && (
        <div className="absolute -top-6 left-12 z-20 max-w-[200px] animate-bounce">
            <div className="bg-white text-black text-[10px] font-bold p-2 border-2 border-black shadow-[2px_2px_0_0_rgba(0,0,0,0.5)] relative">
                "{employee.profile.motto}"
                {/* Triangle tail */}
                <div className="absolute -bottom-2 left-4 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-black"></div>
                <div className="absolute -bottom-[5px] left-4 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white"></div>
            </div>
        </div>
      )}
      
      {/* Top Row: Avatar + Info + Salary */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-3">
          {/* Avatar Area */}
          <div 
            onClick={() => onViewProfile(employee.id)}
            className="w-14 h-14 bg-stone-950 border-2 border-stone-500 flex-shrink-0 cursor-pointer hover:border-amber-400 hover:scale-105 transition-transform relative group overflow-hidden"
          >
             <img 
               src={`/images/${employee.avatarId}.png`} 
               alt={employee.name} 
               className="w-full h-full object-cover contrast-110" 
               onError={(e) => { e.currentTarget.src = '/images/char_locked.png'; }} // Fallback
             />
             <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
          </div>
          
          {/* Text Info */}
          <div className="flex flex-col justify-center">
            <h3 className="font-bold text-base text-stone-100 leading-tight mb-1 tracking-wide">{employee.name}</h3>
            <span className="self-start text-xs font-bold text-stone-300 uppercase bg-black/40 px-1.5 py-0.5 border border-stone-700 rounded-sm">
                {employee.type}
            </span>
          </div>
        </div>
        
        {/* Salary */}
        <div className="text-right mt-1">
            <div className="font-mono font-black text-red-300 text-lg flex items-center justify-end">
                -{employee.salary}<span className="text-[10px] text-stone-500 ml-0.5">$</span>
            </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-3 bg-black/20 p-2 border border-stone-700/50">
        <div className="flex items-center space-x-2">
             <Zap size={14} className="text-stone-400"/>
             <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => ( 
                    <div key={i} className={`w-2 h-2 ${i < Math.ceil(employee.ability/2) ? 'bg-cyan-400 shadow-[0_0_4px_rgba(34,211,238,0.8)]' : 'bg-stone-800'}`}></div>
                ))}
            </div>
        </div>
        
        <div className="flex items-center space-x-2 w-full">
            <TrendingUp size={14} className="text-stone-400"/>
            <div className="flex-grow bg-stone-900 h-2 border border-stone-700 relative">
                <div className={`h-full ${moraleColor} transition-all duration-500`} style={{ width: `${employee.morale}%` }}></div>
            </div>
        </div>
      </div>

      {/* Warning State */}
      {employee.idleness > 20 && (
          <div className="flex items-center justify-center space-x-2 text-xs text-white bg-red-600 p-1.5 border-2 border-red-900 mb-3 animate-pulse shadow-[2px_2px_0_0_rgba(0,0,0,0.5)]">
              <Skull size={14} className="text-yellow-300" />
              <span className="font-bold tracking-wider text-yellow-300 drop-shadow-[1px_1px_0_rgba(0,0,0,0.8)]">高摸鱼风险</span>
              <Skull size={14} className="text-yellow-300" />
          </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button 
            onClick={(e) => { e.stopPropagation(); onBonus(employee.id); }}
            className="flex-1 flex items-center justify-center py-2 bg-indigo-800 hover:bg-indigo-700 active:bg-indigo-950 text-white text-xs font-bold border-x border-t-2 border-b-[4px] border-indigo-950 active:border-b-2 active:translate-y-[2px] transition-all duration-75 shadow-sm"
        >
            <Coffee size={14} className="mr-1.5"/> 奖励
        </button>
        <button 
            onClick={(e) => { e.stopPropagation(); onFire(employee.id); }}
            className="flex-1 flex items-center justify-center py-2 bg-red-800 hover:bg-red-700 active:bg-red-950 text-white text-xs font-bold border-x border-t-2 border-b-[4px] border-red-950 active:border-b-2 active:translate-y-[2px] transition-all duration-75 shadow-sm"
        >
            <Trash2 size={14} className="mr-1.5"/> 解雇
        </button>
      </div>
    </div>
  );
};
