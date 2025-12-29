import React from 'react';
import { GameEvent } from '../types';
import { AlertTriangle } from 'lucide-react';

interface Props {
  event: GameEvent;
  onOptionSelect: (optionIndex: number) => void;
}

export const EventModal: React.FC<Props> = ({ event, onOptionSelect }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="max-w-lg w-full relative">
        
        {/* Background Frame Image */}
        <img 
          src="/images/event_frame.png" 
          alt="Event Frame" 
          className="absolute inset-0 w-full h-full object-fill pointer-events-none z-0"
        />
        
        {/* Content Container with padding to avoid frame overlap */}
        <div className="relative z-10 p-12">
          {/* Header */}
          <div className="flex items-start space-x-4 mb-6">
              <div className="bg-amber-950 p-2 border-2 border-amber-500 text-amber-500 flex-shrink-0 shadow-lg">
                  <AlertTriangle size={32} />
              </div>
              <div className="bg-black/60 p-3 rounded border border-amber-700/50">
                  <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-wider drop-shadow-[3px_3px_0_#000] text-shadow-[0_0_10px_rgba(0,0,0,0.8)]">{event.title}</h2>
                  <p className="text-amber-100 text-sm leading-relaxed drop-shadow-[2px_2px_0_#000]">{event.description}</p>
              </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
              {event.options.map((option, idx) => (
                  <button
                      key={idx}
                      onClick={() => onOptionSelect(idx)}
                      className="w-full text-left group relative p-4 bg-stone-900/95 border-2 border-stone-500 hover:bg-stone-800/95 hover:border-amber-500 active:border-amber-400 active:bg-stone-700/95 transition-none shadow-[4px_4px_0_0_#000] active:translate-y-1 active:shadow-[2px_2px_0_0_#000]"
                  >
                      <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-white drop-shadow-[2px_2px_0_#000] group-hover:text-amber-300">
                              {idx + 1}. {option.label}
                          </span>
                          {option.cost && (
                              <span className="text-xs font-mono bg-black/90 px-2 py-1 text-red-300 border-2 border-red-800 shadow-lg">
                                  {Object.entries(option.cost).map(([k, v]) => `-${v} ${k === 'scrap' ? '废土币' : k}`).join(', ')}
                              </span>
                          )}
                      </div>
                      {option.description && (
                          <div className="text-xs text-stone-300 group-hover:text-stone-200 pl-4 drop-shadow-[1px_1px_0_#000]">
                              {'>'} {option.description}
                          </div>
                      )}
                  </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};