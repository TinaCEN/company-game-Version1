import React from 'react';
import { GameEvent, GameState } from '../types';
import { Radio } from 'lucide-react';

export interface NewsItem {
    id: string;
    title: string;
    content: string;
    kpiRequirement: number;
}

interface Props {
  news: NewsItem;
  onClose: () => void;
}

export const NewsFlash: React.FC<Props> = ({ news, onClose }) => {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black">
      {/* CRT Scanline Overlay */}
      <div className="absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%] pointer-events-none"></div>
      
      <div className="w-full max-w-lg bg-blue-900 text-white relative border-y-8 border-black p-1">
         {/* News Header */}
         <div className="bg-red-600 text-white font-black text-2xl uppercase italic tracking-widest px-4 py-2 mb-4 animate-pulse flex items-center gap-2">
            <Radio size={24} className="animate-spin" /> BREAKING NEWS
         </div>

         <div className="flex flex-row items-end gap-4 px-4 pb-4">
            {/* Anchor Avatar */}
            <div className="w-24 h-24 bg-stone-800 border-2 border-white/50 flex-shrink-0 relative overflow-hidden">
                <img src="/images/breakingnew.png" alt="Anchor" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 w-full bg-blue-800 text-[10px] text-center font-bold">WSTV</div>
            </div>

            {/* Content */}
            <div className="flex-1">
                <h2 className="text-3xl font-bold text-yellow-300 drop-shadow-[2px_2px_0_#000] mb-2 leading-none">
                    {news.title}
                </h2>
                <div className="bg-blue-800/80 p-2 border border-blue-500 text-sm font-mono leading-tight shadow-lg">
                    {news.content}
                </div>
            </div>
         </div>

         {/* Scrolling Ticker */}
         <div className="bg-yellow-400 text-black font-bold text-sm py-1 overflow-hidden whitespace-nowrap border-t-4 border-black">
             <div className="animate-[marquee_10s_linear_infinite] inline-block px-4">
                 +++ 废土商业周刊：本市诞生新的商业奇迹 +++ 僵尸潮预计今晚抵达 +++ 咖啡豆价格再创新高 +++ 
             </div>
         </div>
         
         <button 
            onClick={onClose}
            className="absolute top-2 right-2 text-white/50 hover:text-white text-xs border border-white/30 px-2 py-1"
         >
             关闭信号 [X]
         </button>
      </div>

      <style>{`
        @keyframes marquee {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
};