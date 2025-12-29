
import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_STATE, INITIAL_EMPLOYEES, RECRUIT_COST, COFFEE_COST, COFFEE_SELL_PRICE, COMFORT_COST, CODEX_ENTRIES } from './constants';
import { GameState, GameEvent, GameRecord } from './types';
import { generateEmployee, processDay, generateDailyEvent } from './services/gameEngine';
import { ResourceBar } from './components/ResourceBar';
import { EmployeeCard } from './components/EmployeeCard';
import { EventModal } from './components/EventModal';
import { SplashScreen } from './components/SplashScreen';
import { PixelCelebration } from './components/PixelCelebration';
import { TutorialModal } from './components/TutorialModal';
import { EmployeeDetailModal } from './components/EmployeeDetailModal';
import { NewsFlash } from './components/NewsFlash';
import { Briefcase, UserPlus, Coffee, Armchair, ChevronRight, Play, Gamepad2, Skull, ShoppingBag, Users, FileText, ArrowLeft, Trophy, ScrollText, Archive, BookOpen, Lock, HandCoins, Volume2, VolumeX, Terminal } from 'lucide-react';

interface ToastMsg {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

// --- Advanced Procedural Audio Engine ---
const SynthAudio = {
    ctx: null as AudioContext | null,
    init: () => {
        if (!SynthAudio.ctx) {
            SynthAudio.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
    },
    play: (type: string) => {
        try {
            SynthAudio.init();
            if (!SynthAudio.ctx) return;
            const ctx = SynthAudio.ctx;
            const t = ctx.currentTime;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'click') {
                // High blip
                osc.type = 'square';
                osc.frequency.setValueAtTime(400, t);
                osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
                gain.gain.setValueAtTime(0.05, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
                osc.start(t);
                osc.stop(t + 0.1);
            } else if (type === 'recruit') {
                // RPG Level up style
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, t);
                osc.frequency.setValueAtTime(554, t + 0.1); // C#
                osc.frequency.setValueAtTime(659, t + 0.2); // E
                gain.gain.setValueAtTime(0.1, t);
                gain.gain.linearRampToValueAtTime(0, t + 0.4);
                osc.start(t);
                osc.stop(t + 0.4);
            } else if (type === 'fire') {
                // Noise burst (shredder)
                const bufferSize = ctx.sampleRate * 0.4;
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                const noise = ctx.createBufferSource();
                noise.buffer = buffer;
                const noiseGain = ctx.createGain();
                noise.connect(noiseGain);
                noiseGain.connect(ctx.destination);
                noiseGain.gain.setValueAtTime(0.15, t);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
                noise.start(t);
            } else if (type === 'buy') {
                // Coin ding
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1200, t);
                osc.frequency.exponentialRampToValueAtTime(1800, t + 0.05);
                gain.gain.setValueAtTime(0.08, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
                osc.start(t);
                osc.stop(t + 0.4);
            } else if (type === 'sell') {
                // Cash register (Cha-ching)
                // Short noise burst + High sine
                const bufferSize = ctx.sampleRate * 0.1;
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
                const noise = ctx.createBufferSource();
                noise.buffer = buffer;
                const noiseGain = ctx.createGain();
                noise.connect(noiseGain);
                noiseGain.connect(ctx.destination);
                noiseGain.gain.setValueAtTime(0.1, t);
                noiseGain.gain.linearRampToValueAtTime(0, t + 0.1);
                noise.start(t);

                const coinOsc = ctx.createOscillator();
                const coinGain = ctx.createGain();
                coinOsc.connect(coinGain);
                coinGain.connect(ctx.destination);
                coinOsc.type = 'square';
                coinOsc.frequency.setValueAtTime(1500, t + 0.1);
                coinGain.gain.setValueAtTime(0.08, t + 0.1);
                coinGain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
                coinOsc.start(t + 0.1);
                coinOsc.stop(t + 0.6);
            } else if (type === 'bonus') {
                // Powerup
                osc.type = 'sine';
                osc.frequency.setValueAtTime(300, t);
                osc.frequency.linearRampToValueAtTime(600, t + 0.2);
                gain.gain.setValueAtTime(0.1, t);
                gain.gain.linearRampToValueAtTime(0, t + 0.3);
                osc.start(t);
                osc.stop(t + 0.3);
            } else if (type === 'upgrade') {
                 // Heavy mechanical thud
                 osc.type = 'square';
                 osc.frequency.setValueAtTime(100, t);
                 osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);
                 gain.gain.setValueAtTime(0.15, t);
                 gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
                 osc.start(t);
                 osc.stop(t + 0.3);
            } else {
                // Generic fallback
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, t);
                gain.gain.setValueAtTime(0.05, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
                osc.start(t);
                osc.stop(t + 0.1);
            }
        } catch (e) {
            console.error("Synth audio error", e);
        }
    }
};

// Ambient Drone Fallback (Industrial Hum)
const AmbientDrone = {
    ctx: null as AudioContext | null,
    osc: null as OscillatorNode | null,
    gain: null as GainNode | null,
    isPlaying: false,
    init: () => {
        if (!AmbientDrone.ctx) AmbientDrone.ctx = SynthAudio.ctx || new (window.AudioContext || (window as any).webkitAudioContext)();
    },
    play: () => {
        if (AmbientDrone.isPlaying) return;
        try {
            AmbientDrone.init();
            if (!AmbientDrone.ctx) return;
            const ctx = AmbientDrone.ctx;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sawtooth';
            osc.frequency.value = 60; // Low hum
            
            // Lowpass filter to make it muffled
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 200;

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            gain.gain.value = 0.03; // Very quiet
            osc.start();
            
            AmbientDrone.osc = osc;
            AmbientDrone.gain = gain;
            AmbientDrone.isPlaying = true;
        } catch(e) {}
    },
    stop: () => {
        if (AmbientDrone.osc) {
            try { AmbientDrone.osc.stop(); AmbientDrone.osc.disconnect(); } catch(e){}
            AmbientDrone.osc = null;
        }
        AmbientDrone.isPlaying = false;
    },
    setVolume: (val: number) => {
        if (AmbientDrone.gain) {
            AmbientDrone.gain.gain.setTargetAtTime(val, AmbientDrone.ctx?.currentTime || 0, 0.5);
        }
    }
};

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    ...INITIAL_STATE,
    employees: INITIAL_EMPLOYEES
  });
  
  const [showCelebration, setShowCelebration] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  
  // Random office background
  const [officeBg, setOfficeBg] = useState('/images/bg_office2.png');
  
  // Audio State & Refs
  const [isMuted, setIsMuted] = useState(() => {
      return localStorage.getItem('wasteland_audio_muted') === 'true';
  });
  const bgmGameRef = useRef<HTMLAudioElement | null>(null);
  const bgmGameOverRef = useRef<HTMLAudioElement | null>(null);
  // Track if we are using fallback drone
  const [usingDrone, setUsingDrone] = useState(false);
  
  const [history, setHistory] = useState<GameRecord[]>(() => {
      const saved = localStorage.getItem('wasteland_kpi_history');
      return saved ? JSON.parse(saved) : [];
  });

  const [unlockedCodexIds, setUnlockedCodexIds] = useState<string[]>(() => {
      const saved = localStorage.getItem('wasteland_kpi_codex');
      return saved ? JSON.parse(saved) : ['char_01', 'char_02']; 
  });

  const logEndRef = useRef<HTMLDivElement>(null);

  // Initialize Audio
  useEffect(() => {
    // User requested BGM replacement
    bgmGameRef.current = new Audio('/audio/bgm_game.mp3');
    bgmGameRef.current.loop = true;
    bgmGameRef.current.volume = 0.3; 
    bgmGameRef.current.muted = isMuted;

    bgmGameOverRef.current = new Audio('/audio/bgm_gameover.MP3');
    bgmGameOverRef.current.loop = true;
    bgmGameOverRef.current.volume = 0.4;
    bgmGameOverRef.current.muted = isMuted;
    
    return () => {
        bgmGameRef.current?.pause();
        bgmGameOverRef.current?.pause();
        AmbientDrone.stop();
    };
  }, []);

  // Sync Mute State
  useEffect(() => {
      if (bgmGameRef.current) bgmGameRef.current.muted = isMuted;
      if (bgmGameOverRef.current) bgmGameOverRef.current.muted = isMuted;
      
      if (usingDrone) {
          AmbientDrone.setVolume(isMuted ? 0 : 0.03);
      }
      localStorage.setItem('wasteland_audio_muted', String(isMuted));
  }, [isMuted, usingDrone]);

  const toggleAudio = () => {
      setIsMuted(prev => !prev);
  };

  // Manage BGM based on Phase
  useEffect(() => {
      if (state.phase === 'PLAYING') {
          bgmGameOverRef.current?.pause();
          // NOTE: BGM play logic moved to startGame to comply with Autoplay Policies
      } else if (state.phase === 'GAME_OVER') {
          bgmGameRef.current?.pause();
          AmbientDrone.stop();
          if (bgmGameOverRef.current) {
            bgmGameOverRef.current.currentTime = 0;
            bgmGameOverRef.current.play().catch(e => console.log(e));
          }
      } else if (state.phase === 'SPLASH') {
          bgmGameRef.current?.pause();
          bgmGameOverRef.current?.pause();
          AmbientDrone.stop();
      }
  }, [state.phase]);

  // Improved SFX Player
  const playSound = (sound: 'click' | 'recruit' | 'fire' | 'bonus' | 'buy' | 'sell' | 'upgrade') => {
      if (isMuted) return;

      const sfx = new Audio(`/audio/sfx_${sound}.MP3`);
      sfx.volume = 0.8;
      
      sfx.play().catch(e => {
          // Fallback to synthesis if file missing
          SynthAudio.play(sound);
      });
  };

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.logs]);

  useEffect(() => {
      if (state.phase === 'GAME_OVER') {
          const newRecord: GameRecord = {
              id: Date.now().toString(),
              timestamp: Date.now(),
              dateStr: new Date().toLocaleDateString('zh-CN'),
              difficulty: state.difficultyLabel,
              daysSurvived: state.day - 1,
              finalKpi: Math.floor(state.resources.kpi),
              ending: state.endingType
          };
          
          setHistory(prev => {
              if (prev.length > 0 && (newRecord.timestamp - prev[0].timestamp < 1000)) return prev;
              const updated = [newRecord, ...prev];
              localStorage.setItem('wasteland_kpi_history', JSON.stringify(updated));
              return updated;
          });
      }
  }, [state.phase]);

  const unlockCharacter = (codexId: string) => {
      if (!unlockedCodexIds.includes(codexId)) {
          setUnlockedCodexIds(prev => {
              const next = [...prev, codexId];
              localStorage.setItem('wasteland_kpi_codex', JSON.stringify(next));
              return next;
          });
          showToast("图鉴解锁: 新角色！", 'success');
      }
  };

  useEffect(() => {
      state.employees.forEach(emp => {
          const match = CODEX_ENTRIES.find(entry => entry.matchAvatarId === emp.avatarId);
          if (match) {
              unlockCharacter(match.id);
          }
      });
  }, [state.employees]);

  const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'danger' = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [{ id: Math.random().toString(), day: prev.day, message, type }, ...prev.logs]
    }));
  };

  const showToast = (text: string, type: 'success' | 'error' | 'info') => {
      const id = Date.now();
      setToasts(prev => [...prev, { id, text, type }]);
      setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
      }, 2000);
  };

  const enterDifficultySelect = () => {
      playSound('click');
      setState(prev => ({ ...prev, phase: 'DIFFICULTY_SELECT' }));
  };

  const startGame = (days: number, label: string) => {
    playSound('click');
    
    // Randomly select office background
    const backgrounds = ['/images/bg_office2.png', '/images/bg_office3.png', '/images/bg_office3png.png'];
    setOfficeBg(backgrounds[Math.floor(Math.random() * backgrounds.length)]);
    
    // Explicitly handle Audio in user interaction context
    if (bgmGameRef.current) {
        bgmGameRef.current.currentTime = 0;
        // Stop any existing drone immediately
        AmbientDrone.stop();
        
        bgmGameRef.current.play()
            .then(() => {
                // Success: Ensure drone is off
                setUsingDrone(false);
            })
            .catch(e => {
                console.warn("BGM Play failed (blocked or missing), using Drone fallback", e);
                setUsingDrone(true);
                AmbientDrone.play();
            });
    }

    setState({
        ...INITIAL_STATE,
        maxDays: days,
        difficultyLabel: label,
        phase: 'PLAYING',
        employees: INITIAL_EMPLOYEES
    });

    const hasSeenTutorial = localStorage.getItem('wasteland_kpi_tutorial_seen');
    if (!hasSeenTutorial) {
        setShowTutorial(true);
    }
  };

  const closeTutorial = () => {
      playSound('click');
      setShowTutorial(false);
      localStorage.setItem('wasteland_kpi_tutorial_seen', 'true');
  };

  const handleNextDay = () => {
    playSound('click');
    if (state.phase === 'GAME_OVER') return;
    const event = generateDailyEvent(state);
    if (event) {
      setState(prev => ({ ...prev, currentEvent: event }));
      return;
    }
    const nextState = processDay(state);
    setState(nextState);
  };

  const handleEventOption = (optionIndex: number) => {
    playSound('click');
    if (!state.currentEvent) return;
    const option = state.currentEvent.options[optionIndex];
    const eventId = state.currentEvent.id;
    
    if (option.cost) {
      if (option.cost.scrap && state.resources.scrap < option.cost.scrap) {
        showToast("废土币不足！", 'error');
        return;
      }
    }

    if (eventId === 'employee_lottery' || eventId === 'lucky_scrap' || eventId === 'investor_funding') {
         setShowCelebration(true);
         setTimeout(() => setShowCelebration(false), 3000);
    }

    const updates = option.action(state);
    const stateAfterEvent = { ...state, ...updates, currentEvent: null };
    addLog(`处理: ${option.label}`, 'info');
    const nextState = processDay(stateAfterEvent);
    setState(nextState);
  };

  const handleRecruit = () => {
    if (state.resources.scrap < RECRUIT_COST) {
      showToast("经费不足 - 无法招聘", 'error');
      return;
    }
    const newEmp = generateEmployee(state.day, state.resources.reputation);
    
    playSound('recruit');
    setState(prev => ({
      ...prev,
      resources: { ...prev.resources, scrap: prev.resources.scrap - RECRUIT_COST },
      employees: [newEmp, ...prev.employees], 
      logs: [{ id: Math.random().toString(), day: prev.day, message: `招募了 ${newEmp.name}.`, type: 'success' }, ...prev.logs]
    }));
    showToast(`招募成功: ${newEmp.name}`, 'success');
  };

  const handleBuyCoffee = () => {
    if (state.resources.scrap < COFFEE_COST) {
      showToast("经费不足 - 无法购买", 'error');
      return;
    }
    playSound('buy');
    setState(prev => ({
      ...prev,
      resources: { ...prev.resources, scrap: prev.resources.scrap - COFFEE_COST, caffeine: prev.resources.caffeine + 5 },
      logs: [{ id: Math.random().toString(), day: prev.day, message: `囤积了咖啡豆。`, type: 'info' }, ...prev.logs]
    }));
    showToast("咖啡库存 +5", 'success');
  };

  const handleSellCoffee = () => {
    if (state.resources.caffeine < 5) {
        showToast("库存不足", 'error');
        return;
    }
    playSound('sell');
    setState(prev => ({
      ...prev,
      resources: { ...prev.resources, scrap: prev.resources.scrap + COFFEE_SELL_PRICE, caffeine: prev.resources.caffeine - 5 },
      logs: [{ id: Math.random().toString(), day: prev.day, message: `变卖了 5 颗咖啡豆。`, type: 'warning' }, ...prev.logs]
    }));
    showToast(`变卖成功 +${COFFEE_SELL_PRICE} 废土币`, 'success');
  };

  const handleComforts = () => {
    if (state.resources.scrap < COMFORT_COST) {
      showToast("经费不足 - 无法装修", 'error');
      return;
    }
    playSound('upgrade');
    setState(prev => {
        const boostedEmployees = prev.employees.map(e => ({...e, morale: Math.min(100, e.morale + 20)}));
        return {
            ...prev,
            resources: { ...prev.resources, scrap: prev.resources.scrap - COMFORT_COST },
            employees: boostedEmployees,
            logs: [{ id: Math.random().toString(), day: prev.day, message: `办公室升级完成！`, type: 'success' }, ...prev.logs]
        };
    });
    showToast("办公室升级！全员士气 +20", 'success');
  };

  const handleFire = (id: string) => {
    const emp = state.employees.find(e => e.id === id);
    if (!emp) return;
    playSound('fire');
    
    const remainingEmployees = state.employees.filter(e => e.id !== id);
    
    // Check if firing the last employee
    if (remainingEmployees.length === 0) {
      setState(prev => ({
          ...prev,
          employees: [],
          phase: 'GAME_OVER',
          endingType: 'shell_company',
          resources: { ...prev.resources, reputation: 0 },
          logs: [{ id: Math.random().toString(), day: prev.day, message: `解雇了最后一名员工 ${emp.name}。公司已成为空壳！`, type: 'warning' }, ...prev.logs]
      }));
      showToast("🎉 隐藏结局：套壳公司！", 'success');
      return;
    }
    
    setState(prev => ({
        ...prev,
        employees: remainingEmployees,
        resources: { ...prev.resources, reputation: Math.max(0, prev.resources.reputation - 10) },
        logs: [{ id: Math.random().toString(), day: prev.day, message: `解雇了 ${emp.name}。`, type: 'warning' }, ...prev.logs]
    }));
    showToast("员工已解雇 (声望 -10)", 'info');
  };

  const handleBonus = (id: string) => {
    if (state.resources.caffeine < 1) {
        showToast("咖啡豆不足！", 'error');
        return;
    }
    playSound('bonus');
    setState(prev => ({
        ...prev,
        employees: prev.employees.map(e => e.id === id ? { ...e, morale: Math.min(100, e.morale + 15) } : e),
        resources: { ...prev.resources, caffeine: prev.resources.caffeine - 1 },
        logs: [{ id: Math.random().toString(), day: prev.day, message: `发放了奖励。`, type: 'success' }, ...prev.logs]
    }));
    showToast("奖励发放成功", 'success');
  };

  const handleRestart = () => {
      playSound('click');
      setState({ ...INITIAL_STATE, phase: 'SPLASH', employees: INITIAL_EMPLOYEES });
  };
  
  const handleCloseNews = () => {
      playSound('click');
      if (state.activeNews) {
          addLog(`新闻突发：${state.activeNews.title}`, 'success');
          setState(prev => ({ ...prev, activeNews: undefined }));
      }
  };

  const handleViewProfile = (employeeId: string) => {
      playSound('click');
      setSelectedEmployee(employeeId);
  };
  
  const handleCloseProfile = () => {
      playSound('click');
      setSelectedEmployee(null);
  };

  // --- GLOBAL UI OVERLAY ---
  // Audio Control removed as per user request

  // 1. Splash Screen
  if (state.phase === 'SPLASH') {
      return (
        <>
            <SplashScreen onStart={enterDifficultySelect} />
        </>
      );
  }

  // 2. Codex Screen
  if (state.phase === 'CODEX') {
      return (
        <div className="h-screen w-full bg-stone-900 flex flex-col relative overflow-hidden font-pixel safe-top safe-bottom">
            {/* ... Codex UI ... */}
            <div className="p-4 flex items-center border-b-2 border-stone-700 bg-stone-950 z-10 shadow-lg pr-16">
                <button onClick={enterDifficultySelect} className="text-stone-400 hover:text-white mr-4">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-xl font-bold text-amber-500 flex items-center gap-2 text-shadow-retro">
                    <BookOpen size={24} /> 员工图鉴
                </h2>
                <div className="ml-auto text-xs text-stone-500 font-mono mr-4">
                    {unlockedCodexIds.length}/{CODEX_ENTRIES.length} 已解锁
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-2 gap-4 pb-8">
                    {CODEX_ENTRIES.map((entry) => {
                        const isUnlocked = unlockedCodexIds.includes(entry.id);
                        return (
                            <div key={entry.id} className={`relative border-4 ${isUnlocked ? 'border-stone-600 bg-stone-800' : 'border-stone-800 bg-stone-950'} shadow-[4px_4px_0_0_#000] flex flex-col`}>
                                <div className="relative w-full pb-[131%] bg-black overflow-hidden group">
                                    <img 
                                        src={isUnlocked ? entry.placeholderImg : '/images/char_locked.png'} 
                                        alt={entry.name}
                                        className={`absolute inset-0 w-full h-full object-cover transition-all ${isUnlocked ? 'contrast-125 saturate-50 group-hover:grayscale-0 grayscale' : 'opacity-50'}`}
                                    />
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/80 p-1 text-center border-t-2 border-stone-700">
                                        <span className={`text-xs font-bold ${isUnlocked ? 'text-white' : 'text-stone-600'}`}>
                                            {isUnlocked ? entry.name : '???'}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-2 min-h-[50px] flex items-center justify-center text-center">
                                    <p className="text-[10px] text-stone-400 leading-tight">
                                        {isUnlocked ? entry.description : '继续探索废土以解锁此角色。'}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      );
  }

  // 3. History Screen (omitted detail for brevity, logic exists)
  if (state.phase === 'HISTORY') {
      return (
        <div className="h-screen w-full bg-stone-900 flex flex-col relative overflow-hidden font-pixel safe-top safe-bottom">
            <div className="p-4 flex items-center border-b-2 border-stone-700 bg-black/20 pr-16">
                <button onClick={enterDifficultySelect} className="text-stone-400 hover:text-white mr-4">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-xl font-bold text-green-500 flex items-center gap-2 text-shadow-retro">
                    <Archive size={24} /> 历史档案
                </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {history.length === 0 ? (
                    <div className="text-center text-stone-600 mt-20 font-mono">暂无数据记录...</div>
                ) : (
                    history.map((record) => (
                        <div key={record.id} className="bg-stone-800 border-l-4 border-stone-600 p-3 shadow-md flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs px-1.5 py-0.5 font-bold bg-stone-700 text-stone-400">{record.difficulty}</span>
                                    <span className="text-xs text-stone-500">{record.dateStr}</span>
                                </div>
                                <div className="text-stone-300 text-sm font-mono">存活 {record.daysSurvived} 天</div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] text-stone-500 uppercase">Total KPI</div>
                                <div className="text-xl font-bold text-cyan-400">{record.finalKpi}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      );
  }

  // 4. Difficulty Select
  if (state.phase === 'DIFFICULTY_SELECT') {
    return (
        <div className="h-screen w-full bg-stone-900 flex flex-col relative overflow-hidden font-pixel safe-top safe-bottom">
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle,_#444_1px,_transparent_1px)] bg-[length:16px_16px]"></div>
            <div className="p-4 flex justify-between items-center z-20 pr-16">
                <button onClick={() => setState(prev => ({...prev, phase: 'SPLASH'}))} className="text-stone-500 hover:text-white"><ArrowLeft size={24} /></button>
                <div className="flex gap-2">
                    <button onClick={() => setState(prev => ({...prev, phase: 'CODEX'}))} className="flex items-center gap-1 px-3 py-1 bg-stone-800 border border-stone-600 text-amber-300 text-xs shadow-[2px_2px_0_0_#000]">
                        <BookOpen size={14} /> 图鉴
                    </button>
                    <button onClick={() => setState(prev => ({...prev, phase: 'HISTORY'}))} className="flex items-center gap-1 px-3 py-1 bg-stone-800 border border-stone-600 text-stone-300 text-xs shadow-[2px_2px_0_0_#000]">
                        <ScrollText size={14} /> 档案
                    </button>
                </div>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 space-y-8 -mt-16">
                <h2 className="text-2xl font-bold text-white border-b-4 border-amber-500 pb-2">选择任期时长</h2>
                <div className="w-full max-w-xs space-y-4">
                    <button onClick={() => startGame(60, '速通')} className="w-full bg-cyan-900 border-2 border-cyan-500 text-white py-4 px-6 font-bold text-lg shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] flex items-center justify-between">
                        <div><div className="text-cyan-300">60 天 (速通)</div><div className="text-[10px] text-cyan-500 font-normal text-left">适合新手 CEO</div></div>
                        <Play size={20} className="text-cyan-400" />
                    </button>
                    <button onClick={() => startGame(180, '标准')} className="w-full bg-stone-800 border-2 border-stone-500 text-white py-4 px-6 font-bold text-lg shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] flex items-center justify-between">
                        <div><div className="text-stone-300">180 天 (标准)</div><div className="text-[10px] text-stone-500 font-normal text-left">标准的社畜体验</div></div>
                        <Gamepad2 size={20} className="text-stone-400" />
                    </button>
                    <button onClick={() => startGame(365, '困难')} className="w-full bg-red-950 border-2 border-red-600 text-white py-4 px-6 font-bold text-lg shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] flex items-center justify-between">
                        <div><div className="text-red-400">365 天 (困难)</div><div className="text-[10px] text-red-600 font-normal text-left">只有疯子才选这个</div></div>
                        <Skull size={20} className="text-red-500" />
                    </button>
                </div>
            </div>
        </div>
    );
  }

  // 5. Game Over
  if (state.phase === 'GAME_OVER') {
      // Special Shell Company Ending
      if (state.endingType === 'shell_company') {
          return (
              <div className="h-screen bg-stone-950 flex flex-col items-center justify-center p-6 text-center text-white safe-top safe-bottom relative">
                  <div className="absolute inset-0 bg-black/90"></div>
                  <div className="relative z-10 w-full flex flex-col items-center max-w-2xl">
                      {/* Shell Company Frame */}
                      <div className="relative w-full">
                          <img 
                            src="/images/shell_company.png" 
                            alt="Shell Company" 
                            className="w-full h-auto"
                          />
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-16">
                              <h1 className="text-4xl font-black mb-4 text-yellow-400 drop-shadow-[4px_4px_0_#000] animate-pulse">
                                  🎉 隐藏结局 🎉
                              </h1>
                              <h2 className="text-3xl font-black mb-6 text-orange-400 drop-shadow-[3px_3px_0_#000]">
                                  套壳公司
                              </h2>
                              <p className="text-lg text-white mb-4 drop-shadow-[2px_2px_0_#000] leading-relaxed">
                                  恭喜你，获得<span className="text-yellow-300 font-bold">「套壳公司」</span>称号！
                              </p>
                              <p className="text-sm text-amber-200 drop-shadow-[1px_1px_0_#000] mb-6 max-w-md leading-relaxed">
                                  没有员工，公司照样运转。<br/>
                                  这才是资本家的最高境界！<br/>
                                  空气创业，灵魂摸鱼。
                              </p>
                              <div className="text-xs text-stone-400 font-mono">
                                  存活了 {state.day-1} 天 | KPI: {Math.floor(state.resources.kpi)}
                              </div>
                          </div>
                      </div>
                      <button onClick={handleRestart} className="mt-8 w-full max-w-xs py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold border-2 border-black shadow-[4px_4px_0_0_#fff] active:translate-y-1 active:shadow-none">
                          再来一次
                      </button>
                  </div>
              </div>
          );
      }
      
      // Normal Game Over
      return (
          <div className="h-screen bg-stone-950 flex flex-col items-center justify-center p-6 text-center text-white safe-top safe-bottom relative bg-cover bg-center"
               style={{ backgroundImage: 'url("/images/bg_gameover.png")' }}>
              <div className="absolute inset-0 bg-black/80"></div>
              <div className="relative z-10 w-full flex flex-col items-center">
                  <h1 className="text-5xl font-black mb-6 text-red-500 text-shadow-retro">GAME OVER</h1>
                  <div className="w-full max-w-xs bg-stone-800 p-6 border-2 border-stone-600 shadow-[8px_8px_0_0_#000] mb-8">
                      <div className="text-xl font-bold mb-4 pb-2 border-b border-stone-600">
                          {state.endingType === 'GOOD_GUY' && <span className="text-green-400">良心老板</span>}
                          {state.endingType === 'BLACK_HEART' && <span className="text-purple-400">黑心资本家</span>}
                          {state.endingType === 'FIRED' && <span className="text-red-500">被董事会开除</span>}
                          {state.endingType === 'BANKRUPT' && <span className="text-orange-500">公司破产</span>}
                      </div>
                      <div className="space-y-2 text-sm text-stone-300 font-mono">
                          <div className="flex justify-between"><span>存活:</span> <span>{state.day-1} 天</span></div>
                          <div className="flex justify-between"><span>KPI:</span> <span className="text-cyan-400">{Math.floor(state.resources.kpi)}</span></div>
                      </div>
                  </div>
                  <p className="text-[10px] text-stone-500 mb-4 px-4 font-mono leading-tight">* 据统计，这个地球只有 0.0000000001% 的人才能通关。</p>
                  <button onClick={handleRestart} className="w-full max-w-xs py-4 bg-amber-600 text-white font-bold border-2 border-black shadow-[4px_4px_0_0_#fff] active:translate-y-1 active:shadow-none">东山再起</button>
              </div>
          </div>
      );
  }

  // 6. Main Game
  return (
    <div className="h-screen w-full bg-stone-900 flex flex-col overflow-hidden crt-flicker relative bg-cover bg-center"
         style={{ backgroundImage: `url("${officeBg}")` }}>
      
      {/* Dark Overlay for readability over bg */}
      <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>
      {/* Background Fallback if Image fails */}
      <div className="absolute inset-0 z-[-1] bg-stone-900 opacity-100" 
           style={{backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
          <div className="absolute top-16 left-0 right-0 z-[100] flex flex-col items-center space-y-2 pointer-events-none">
            {toasts.map(toast => (
                <div key={toast.id} className={`px-3 py-1.5 border-2 shadow-md text-xs font-bold animate-[slide-down_0.2s_ease-out] flex items-center gap-1 ${
                    toast.type === 'success' ? 'bg-green-900 border-green-500 text-green-100' :
                    toast.type === 'error' ? 'bg-red-900 border-red-500 text-red-100' :
                    'bg-stone-800 border-stone-500 text-stone-200'
                }`}>
                    {toast.type === 'success' && <Trophy size={12} className="text-yellow-400" />}
                    {toast.text}
                </div>
            ))}
            <style>{`@keyframes slide-down { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
          </div>

          <ResourceBar state={state} />

          {state.activeNews && <NewsFlash news={state.activeNews} onClose={handleCloseNews} />}
          {showCelebration && <PixelCelebration />}
          {showTutorial && <TutorialModal onClose={closeTutorial} />}
          {selectedEmployee && <EmployeeDetailModal employee={state.employees.find(e => e.id === selectedEmployee)!} onClose={handleCloseProfile} />}
          {state.currentEvent && <EventModal event={state.currentEvent} onOptionSelect={handleEventOption} />}

          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Upper Section: Employees */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-hide relative">
                 <div className="flex justify-between items-end border-b-2 border-stone-700 pb-2 mb-2 bg-black/40 p-2">
                    <h2 className="text-lg font-bold text-stone-200 flex items-center gap-2"><Users size={18} className="text-amber-500"/> 员工 ({state.employees.length})</h2>
                    <span className="text-xs text-stone-500">工资: -{state.employees.reduce((acc,e)=>acc+e.salary,0)}/天</span>
                </div>
                <div className="space-y-4">
                    {state.employees.map(emp => (
                        <EmployeeCard key={emp.id} employee={emp} onFire={handleFire} onBonus={handleBonus} onViewProfile={handleViewProfile} />
                    ))}
                </div>

                {/* Floating Next Day Button */}
                <div className="sticky bottom-4 float-right clear-both mr-2">
                    <button onClick={handleNextDay} className="bg-green-600 hover:bg-green-500 text-white p-3 rounded-full border-2 border-black shadow-[4px_4px_0_0_#000] active:translate-y-1 active:shadow-[2px_2px_0_0_#000] transition-all">
                        <ChevronRight size={24} strokeWidth={3} />
                    </button>
                </div>
            </div>

            {/* Lower Section: Logs Console */}
            <div className="h-32 bg-black/80 border-t-4 border-stone-600 flex flex-col p-2 relative shadow-[0_-4px_10px_rgba(0,0,0,0.5)]">
                <div className="absolute top-[-12px] left-4 bg-stone-600 text-white text-[10px] font-bold px-2 py-0.5 border border-stone-800 flex items-center gap-1">
                    <Terminal size={10} /> SYS.LOG
                </div>
                <div className="flex-1 overflow-y-auto font-mono text-xs space-y-1 pr-1">
                    {state.logs.slice(0, 20).map((log) => (
                        <div key={log.id} className={`p-1 border-l-2 leading-tight ${
                            log.type === 'danger' ? 'border-red-500 text-red-300' : 
                            log.type === 'success' ? 'border-green-500 text-green-300' :
                            log.type === 'warning' ? 'border-yellow-500 text-yellow-300' :
                            'border-stone-500 text-stone-400'
                        }`}>
                            <span className="opacity-50 mr-1">[D{log.day}]</span>{log.message}
                        </div>
                    ))}
                    <div ref={logEndRef} />
                </div>
            </div>
          </div>

          {/* Bottom Dock */}
          <div className="bg-stone-950 border-t-2 border-black p-2 pb-6 safe-bottom flex justify-between items-center gap-2 z-30">
             <div className="flex-1 flex gap-2 overflow-x-auto">
                <button onClick={handleRecruit} className="flex-1 min-w-[70px] bg-blue-900 border border-blue-600 p-1 flex flex-col items-center justify-center active:bg-blue-800 relative group">
                    <UserPlus size={16} className="text-blue-300 mb-1" /><span className="text-[10px] font-bold text-blue-100">招聘</span>
                </button>
                <button onClick={handleBuyCoffee} className="flex-1 min-w-[70px] bg-orange-900 border border-orange-600 p-1 flex flex-col items-center justify-center active:bg-orange-800 relative">
                    <Coffee size={16} className="text-orange-300 mb-1" /><span className="text-[10px] font-bold text-orange-100">囤咖啡</span>
                </button>
                <button onClick={handleSellCoffee} className="flex-1 min-w-[70px] bg-emerald-900 border border-emerald-600 p-1 flex flex-col items-center justify-center active:bg-emerald-800 relative">
                    <HandCoins size={16} className="text-emerald-300 mb-1" /><span className="text-[10px] font-bold text-emerald-100">卖咖啡</span>
                </button>
                <button onClick={handleComforts} className="flex-1 min-w-[70px] bg-purple-900 border border-purple-600 p-1 flex flex-col items-center justify-center active:bg-purple-800 relative">
                    <Armchair size={16} className="text-purple-300 mb-1" /><span className="text-[10px] font-bold text-purple-100">装修</span>
                </button>
             </div>
          </div>
      </div>
    </div>
  );
};

export default App;
