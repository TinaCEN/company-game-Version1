import React from 'react';
import { GameState } from '../types';
import { Coins, Activity, Coffee, Scale } from 'lucide-react';

interface Props {
  state: GameState;
}

const ResourceItem = ({ icon: Icon, value, color, alert }: { icon: any, value: string | number, color: string, alert?: boolean }) => (
  <div className={`flex items-center space-x-1 bg-stone-800 px-2 py-1 border border-stone-600 shadow-[1px_1px_0_0_#000] ${color} ${alert ? 'animate-pulse' : ''} min-w-[60px] justify-center`}>
    <Icon size={12} strokeWidth={2.5} />
    <span className="font-mono font-bold text-sm leading-none pt-0.5">{value}</span>
  </div>
);

export const ResourceBar: React.FC<Props> = ({ state }) => {
  return (
    <div className="bg-stone-900 border-b-2 border-black p-2 safe-top z-10 shadow-md">
      {/* Row 1: Day & KPI target */}
      <div className="flex justify-between items-center mb-2 px-1">
         <div className="flex items-center space-x-2">
            <div className="bg-red-700 text-white px-2 py-0.5 text-xs font-bold border border-black shadow-[1px_1px_0_0_#000]">
              DAY {state.day}/{state.maxDays}
            </div>
            <div className="text-[10px] text-stone-500 uppercase">
               {state.difficultyLabel}
            </div>
         </div>
         <div className="text-[10px] text-stone-400 font-mono">
           目标: 存活
         </div>
      </div>

      {/* Row 2: Resources Grid */}
      <div className="grid grid-cols-4 gap-1">
        <ResourceItem icon={Coins} value={state.resources.scrap} color={state.resources.scrap < 100 ? "text-red-500" : "text-amber-400"} alert={state.resources.scrap < 0} />
        <ResourceItem icon={Activity} value={Math.floor(state.resources.kpi)} color="text-cyan-400" />
        <ResourceItem icon={Coffee} value={state.resources.caffeine} color="text-orange-300" alert={state.resources.caffeine === 0} />
        <ResourceItem icon={Scale} value={state.resources.reputation} color={state.resources.reputation < 30 ? "text-red-400" : "text-purple-400"} />
      </div>
    </div>
  );
};