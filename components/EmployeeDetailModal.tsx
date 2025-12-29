
import React from 'react';
import { Employee } from '../types';
import { X, User, Heart, Zap, Briefcase, Hash, Quote, Search } from 'lucide-react';

interface Props {
  employee: Employee;
  onClose: () => void;
}

export const EmployeeDetailModal: React.FC<Props> = ({ employee, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-stone-800 border-4 border-stone-500 w-full max-w-md shadow-[8px_8px_0_0_#000] relative flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="bg-stone-700 p-3 border-b-4 border-stone-500 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Briefcase size={18} className="text-stone-400" />
            <span className="font-bold text-stone-200 tracking-wider uppercase">人事档案 // {employee.id}</span>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 bg-stone-900 text-stone-300 font-mono text-sm relative">
           <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]"></div>

           <div className="relative z-10">
              {/* Top Section */}
              <div className="flex gap-4 mb-6">
                 <div className="w-24 h-24 bg-black border-2 border-stone-600 shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] flex-shrink-0">
                    <img 
                      src={`/images/${employee.avatarId}.png`} 
                      alt={employee.name} 
                      className="w-full h-full object-cover contrast-125" 
                      onError={(e) => { e.currentTarget.src = '/images/char_locked.png'; }}
                    />
                 </div>
                 <div className="flex-1 space-y-2">
                    <h2 className="text-2xl font-bold text-white leading-none text-shadow-retro">{employee.name}</h2>
                    <div className="inline-block px-2 py-0.5 bg-amber-900/50 border border-amber-600 text-amber-400 text-xs font-bold">
                        {employee.type}
                    </div>
                    <div className="text-xs text-stone-500 mt-1">
                        薪资: {employee.salary} 废土币/天
                    </div>
                 </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-stone-800 p-2 border border-stone-600 flex items-center gap-2">
                      <Zap size={14} className="text-cyan-400" />
                      <div>
                          <div className="text-[10px] text-stone-500 uppercase">工作能力</div>
                          <div className="text-cyan-300 font-bold">{employee.ability}/10</div>
                      </div>
                  </div>
                  <div className="bg-stone-800 p-2 border border-stone-600 flex items-center gap-2">
                      <Heart size={14} className={employee.morale > 50 ? "text-green-400" : "text-red-400"} />
                      <div>
                          <div className="text-[10px] text-stone-500 uppercase">当前士气</div>
                          <div className={employee.morale > 50 ? "text-green-300 font-bold" : "text-red-300 font-bold"}>{employee.morale}%</div>
                      </div>
                  </div>
              </div>

              {/* Flavor Text */}
              {employee.profile ? (
                  <div className="space-y-4 border-t border-stone-700 pt-4">
                      
                      <div className="flex gap-4">
                          <div className="flex-1">
                              <div className="text-[10px] text-stone-500 mb-0.5 flex items-center gap-1">
                                  <Hash size={10} /> MBTI
                              </div>
                              <div className="text-stone-200 font-bold">{employee.profile.mbti || "???"}</div>
                          </div>
                          <div className="flex-[2]">
                              <div className="text-[10px] text-stone-500 mb-0.5 flex items-center gap-1">
                                  <Search size={10} /> 废土爱好
                              </div>
                              <div className="text-stone-200">{employee.profile.hobby || "发呆"}</div>
                          </div>
                      </div>

                      <div>
                          <div className="text-[10px] text-stone-500 mb-0.5 flex items-center gap-1">
                              <User size={10} /> 生存法则
                          </div>
                          <div className="text-stone-300 italic">"{employee.profile.rule}"</div>
                      </div>

                      <div className="bg-black/30 p-3 border-l-2 border-amber-500 italic text-amber-200 text-xs">
                          <Quote size={12} className="inline mr-1 mb-1 opacity-50"/>
                          {employee.profile.motto}
                      </div>

                  </div>
              ) : null}
           </div>
        </div>
      </div>
    </div>
  );
};
