import React, { useState } from 'react';
import { Coins, Activity, Coffee, Scale, UserPlus, Armchair, Trash2, ArrowRight, Check } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const TutorialModal: React.FC<Props> = ({ onClose }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "CEO 入职手册 (1/3)",
      content: (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-stone-300">
            欢迎来到废土摸鱼公司！你的目标是在 <span className="text-green-400 font-bold">规定天数</span> 内让公司存活下去，并达成尽可能高的 KPI。
          </p>
          <div className="bg-stone-900 p-3 border-l-4 border-red-500 text-xs text-stone-400">
            警告：如果不幸破产（废土币 &lt; -500）或声望归零，你将被董事会“物理清除”。
          </div>
        </div>
      )
    },
    {
      title: "核心资源 (2/3)",
      content: (
        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-stone-900 p-2 border border-stone-700">
            <Coins size={16} className="text-amber-400" />
            <div className="text-xs">
              <span className="font-bold text-stone-200">废土币:</span> 发工资、招聘、买物资。最重要的生存血条。
            </div>
          </div>
          <div className="flex items-center gap-3 bg-stone-900 p-2 border border-stone-700">
            <Activity size={16} className="text-cyan-400" />
            <div className="text-xs">
              <span className="font-bold text-stone-200">KPI:</span> 公司的产出。用于解锁黑市交易或天使投资。
            </div>
          </div>
          <div className="flex items-center gap-3 bg-stone-900 p-2 border border-stone-700">
            <Coffee size={16} className="text-orange-300" />
            <div className="text-xs">
              <span className="font-bold text-stone-200">咖啡豆:</span> 员工的精神支柱。库存为0时士气会暴跌。
            </div>
          </div>
          <div className="flex items-center gap-3 bg-stone-900 p-2 border border-stone-700">
            <Scale size={16} className="text-purple-400" />
            <div className="text-xs">
              <span className="font-bold text-stone-200">声望:</span> 决定结局走向，也影响招聘员工的素质。
            </div>
          </div>
        </div>
      )
    },
    {
      title: "管理手段 (3/3)",
      content: (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-blue-900/30 border border-blue-600/50 p-2 flex flex-col items-center text-center">
              <UserPlus size={16} className="text-blue-300 mb-1" />
              <span>招聘新牛马</span>
            </div>
            <div className="bg-orange-900/30 border border-orange-600/50 p-2 flex flex-col items-center text-center">
              <Coffee size={16} className="text-orange-300 mb-1" />
              <span>囤积咖啡</span>
            </div>
            <div className="bg-purple-900/30 border border-purple-600/50 p-2 flex flex-col items-center text-center">
              <Armchair size={16} className="text-purple-300 mb-1" />
              <span>装修涨士气</span>
            </div>
            <div className="bg-red-900/30 border border-red-600/50 p-2 flex flex-col items-center text-center">
              <Trash2 size={16} className="text-red-300 mb-1" />
              <span>解雇/杀鸡儆猴</span>
            </div>
          </div>
          <p className="text-stone-400 mt-2">
            点击员工卡片上的<span className="text-indigo-400 font-bold"> 奖励 </span>可以消耗咖啡恢复士气。
            <br/>
            如果在卡片上看到 <span className="text-red-500 font-bold blink">高摸鱼风险</span>，请立刻采取措施！
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-stone-800 border-4 border-stone-600 w-full max-w-sm shadow-[8px_8px_0_0_#000] relative flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="bg-stone-700 p-3 border-b-4 border-stone-600 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white tracking-wide text-shadow-retro">
            {steps[step].title}
          </h2>
          <div className="text-xs font-mono text-stone-400">
            v1.0.4
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto">
          {steps[step].content}
        </div>

        {/* Footer / Controls */}
        <div className="p-4 bg-stone-900 border-t-4 border-stone-600 flex justify-end gap-3">
          {step < steps.length - 1 ? (
            <button 
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 font-bold border-b-4 border-amber-800 active:border-b-0 active:translate-y-1 transition-all"
            >
              下一步 <ArrowRight size={16} />
            </button>
          ) : (
            <button 
              onClick={onClose}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 font-bold border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all"
            >
              开始工作 <Check size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};