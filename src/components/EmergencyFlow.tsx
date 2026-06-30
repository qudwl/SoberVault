import React, { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import {
  BrainCircuit,
  Heart,
  ArrowRight,
  X,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

interface EmergencyFlowProps {
  onClose: () => void;
}

type Phase = 'BREATHE' | 'REMIND' | 'STROOP';

const COLOR_OPTIONS = [
  { name: 'Red', hex: '#ef4444', textClass: 'text-red-500', bgClass: 'bg-red-500 hover:bg-red-600' },
  { name: 'Blue', hex: '#3b82f6', textClass: 'text-blue-500', bgClass: 'bg-blue-500 hover:bg-blue-600' },
  { name: 'Green', hex: '#10b981', textClass: 'text-emerald-500', bgClass: 'bg-emerald-500 hover:bg-emerald-600' },
  { name: 'Yellow', hex: '#eab308', textClass: 'text-yellow-500', bgClass: 'bg-yellow-500 hover:bg-yellow-600' },
];

export const EmergencyFlow: React.FC<EmergencyFlowProps> = ({ onClose }) => {
  const { vaultData } = useVault();
  const [phase, setPhase] = useState<Phase>('BREATHE');

  // Phase 1 (Breathing) state
  const [breathingTimeLeft, setBreathingTimeLeft] = useState(60);
  const [isBreathingRunning, setIsBreathingRunning] = useState(true);

  // Phase 2 (Why Reminders) state - read only

  // Phase 3 (Stroop) state
  const [stroopScore, setStroopScore] = useState(0);
  const [stroopTotal, setStroopTotal] = useState(0);
  const [stroopTimeLeft, setStroopTimeLeft] = useState(30);
  const [stroopActive, setStroopActive] = useState(false);
  const [stroopWord, setStroopWord] = useState('');
  const [stroopColor, setStroopColor] = useState<typeof COLOR_OPTIONS[0]>(COLOR_OPTIONS[0]);
  const [gameFinished, setGameFinished] = useState(false);

  // Countdown timer for Breathing
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (phase === 'BREATHE' && isBreathingRunning && breathingTimeLeft > 0) {
      timer = setInterval(() => {
        setBreathingTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [phase, isBreathingRunning, breathingTimeLeft]);

  // Automatic move to phase 2 when breathing finishes (optional, but let's let them skip or proceed)
  useEffect(() => {
    if (breathingTimeLeft === 0) {
      setPhase('REMIND');
    }
  }, [breathingTimeLeft]);

  // Countdown timer for Stroop Game
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (phase === 'STROOP' && stroopActive && stroopTimeLeft > 0) {
      timer = setInterval(() => {
        setStroopTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (stroopTimeLeft === 0 && stroopActive) {
      setStroopActive(false);
      setGameFinished(true);
    }
    return () => clearInterval(timer);
  }, [phase, stroopActive, stroopTimeLeft]);

  // Generate a new Stroop word/color combo
  const generateStroopChallenge = () => {
    const randomWordIdx = Math.floor(Math.random() * COLOR_OPTIONS.length);
    const randomColorIdx = Math.floor(Math.random() * COLOR_OPTIONS.length);

    setStroopWord(COLOR_OPTIONS[randomWordIdx].name);
    setStroopColor(COLOR_OPTIONS[randomColorIdx]);
  };

  const startStroopGame = () => {
    setStroopScore(0);
    setStroopTotal(0);
    setStroopTimeLeft(30);
    setGameFinished(false);
    setStroopActive(true);
    generateStroopChallenge();
  };

  const handleStroopAnswer = (selectedName: string) => {
    if (!stroopActive) return;

    if (selectedName === stroopColor.name) {
      setStroopScore((prev) => prev + 1);
    }
    setStroopTotal((prev) => prev + 1);
    generateStroopChallenge();
  };

  // Helper for Box Breathing instructions
  const getBreathingStatus = () => {
    const elapsed = 60 - breathingTimeLeft;
    const cycleSec = elapsed % 16;

    if (cycleSec >= 0 && cycleSec < 4) {
      return {
        label: 'Inhale',
        instruction: 'Slowly breathe in through your nose...',
        colorClass: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
        scaleClass: 'scale-125 bg-emerald-500/10'
      };
    } else if (cycleSec >= 4 && cycleSec < 8) {
      return {
        label: 'Hold',
        instruction: 'Keep the air inside your lungs comfortably...',
        colorClass: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5',
        scaleClass: 'scale-125 bg-indigo-500/20'
      };
    } else if (cycleSec >= 8 && cycleSec < 12) {
      return {
        label: 'Exhale',
        instruction: 'Let the breath fall away out of your mouth...',
        colorClass: 'text-teal-400 border-teal-500/20 bg-teal-500/5',
        scaleClass: 'scale-100 bg-teal-500/10'
      };
    } else {
      return {
        label: 'Hold',
        instruction: 'Rest empty before the next breath...',
        colorClass: 'text-slate-400 border-slate-500/20 bg-slate-500/5',
        scaleClass: 'scale-100 bg-slate-500/5'
      };
    }
  };

  const breathingInfo = getBreathingStatus();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-4 overflow-y-auto select-none">
      {/* Container Card */}
      <div className="max-w-xl w-full bg-slate-900 border border-zinc-800 rounded-3xl p-8 relative shadow-2xl flex flex-col justify-between min-h-[580px] transition-all">
        
        {/* Absolute Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 text-zinc-500 hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Phase Header Progress Indicator */}
        <div className="flex justify-between items-center gap-2 border-b border-zinc-800/80 pb-5 mb-6">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-zinc-400">Urge Vault Defuser</h3>
          </div>
          <div className="flex gap-1.5">
            <div
              className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                phase === 'BREATHE' ? 'bg-indigo-500' : 'bg-zinc-800'
              }`}
            />
            <div
              className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                phase === 'REMIND' ? 'bg-indigo-500' : 'bg-zinc-800'
              }`}
            />
            <div
              className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                phase === 'STROOP' ? 'bg-indigo-500' : 'bg-zinc-800'
              }`}
            />
          </div>
        </div>

        {/* PHASE 1: BREATHE (REGULATE) */}
        {phase === 'BREATHE' && (
          <div className="flex-1 flex flex-col items-center justify-between space-y-6">
            <div className="text-center space-y-2">
              <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Phase 1: Regulate
              </span>
              <h2 className="text-xl font-bold">60-Second Box Breathing</h2>
              <p className="text-xs text-zinc-400 max-w-sm">
                Box breathing lowers cortisol levels and calms the autonomic nervous system to halt automatic stress reflexes.
              </p>
            </div>

            {/* Breathing Circle Visualization */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Outer pulsing ring */}
              <div
                className={`absolute w-full h-full rounded-full border border-dashed border-zinc-700/50 transition-transform duration-[4000ms] ${
                  isBreathingRunning ? 'animate-breath' : ''
                }`}
              />
              {/* Inner breathing ball */}
              <div
                className={`w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-[4000ms] ease-in-out select-none shadow-xl ${breathingInfo.scaleClass}`}
              >
                <span className="text-2xl font-black tracking-tight">{breathingTimeLeft}s</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 mt-1">Left</span>
              </div>
            </div>

            {/* Instructions box */}
            <div className={`w-full p-4 border rounded-2xl text-center space-y-1 transition-all ${breathingInfo.colorClass}`}>
              <h4 className="font-extrabold text-sm uppercase tracking-widest">{breathingInfo.label}</h4>
              <p className="text-xs">{breathingInfo.instruction}</p>
            </div>

            {/* Controls Row */}
            <div className="w-full flex gap-3">
              <button
                onClick={() => {
                  setBreathingTimeLeft(60);
                  setIsBreathingRunning(true);
                }}
                className="flex-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Reset 60s
              </button>
              <button
                onClick={() => setPhase('REMIND')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                Skip to Remind <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: REMIND (WHY VAULT) */}
        {phase === 'REMIND' && (
          <div className="flex-1 flex flex-col items-center justify-between space-y-6">
            <div className="text-center space-y-2">
              <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Phase 2: Remind
              </span>
              <h2 className="text-xl font-bold">Remember Why You Started</h2>
              <p className="text-xs text-zinc-400 max-w-sm">
                Reconnect with your logic. Read these declarations slowly and internalize their truth before reacting.
              </p>
            </div>

            {/* Custom reminders list */}
            <div className="w-full max-h-56 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              {!vaultData || vaultData.whyVault.length === 0 ? (
                <p className="text-sm text-zinc-500 italic text-center py-4">No custom reminders configured. Add them on the dashboard!</p>
              ) : (
                vaultData.whyVault.map((why, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-zinc-800/40 p-4 rounded-xl flex gap-3 items-start shadow-md"
                  >
                    <div className="w-5 h-5 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-xs shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <p className="text-sm text-zinc-300 font-medium leading-relaxed">{why}</p>
                  </div>
                ))
              )}
            </div>

            {/* Transition row */}
            <div className="w-full flex gap-3">
              <button
                onClick={() => setPhase('BREATHE')}
                className="flex-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                Back to Breathing
              </button>
              <button
                onClick={() => {
                  setPhase('STROOP');
                  startStroopGame();
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                Start Cognitive Interrupter <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PHASE 3: REDIRECT (STROOP COGNITIVE TEST) */}
        {phase === 'STROOP' && (
          <div className="flex-1 flex flex-col justify-between space-y-6">
            <div className="text-center space-y-1">
              <div className="flex justify-center">
                <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Phase 3: Redirect
                </span>
              </div>
              <h2 className="text-xl font-bold flex items-center justify-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
                Stroop Cognitive Game
              </h2>
              <p className="text-[11px] text-zinc-400 max-w-sm mx-auto">
                Rule: Tap the button matching the <strong>FONT COLOR</strong> of the text, ignoring what the word says.
              </p>
            </div>

            {/* Game Screen */}
            {!stroopActive && !gameFinished ? (
              // Start screen
              <div className="bg-slate-950/40 border border-zinc-800/60 rounded-2xl p-6 text-center space-y-4">
                <p className="text-sm text-zinc-300">
                  This game forces your prefrontal cortex to resolve conflicting inputs, interrupting the automatic emotional loop of your craving.
                </p>
                <button
                  onClick={startStroopGame}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-6 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/10 active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4" /> Start 30s Game
                </button>
              </div>
            ) : stroopActive ? (
              // Active Game Board
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-slate-950 border border-zinc-800/30 px-4 py-2.5 rounded-xl text-xs">
                  <div>
                    <span className="text-zinc-500">Score: </span>
                    <span className="font-bold text-emerald-400 font-mono">{stroopScore} / {stroopTotal}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Time Left: </span>
                    <span className="font-bold text-amber-400 font-mono text-sm">{stroopTimeLeft}s</span>
                  </div>
                </div>

                {/* Stimulus word display */}
                <div className="bg-slate-950 border border-zinc-800/40 rounded-2xl py-12 text-center flex items-center justify-center select-none shadow-inner min-h-[140px]">
                  <span
                    className="text-5xl font-black tracking-widest transition-all duration-75 uppercase"
                    style={{ color: stroopColor.hex }}
                  >
                    {stroopWord}
                  </span>
                </div>

                {/* Color choices input grid */}
                <div className="grid grid-cols-2 gap-3">
                  {COLOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.name}
                      onClick={() => handleStroopAnswer(opt.name)}
                      className={`text-white py-3.5 rounded-xl font-bold text-sm shadow-md active:scale-98 transition-all cursor-pointer ${opt.bgClass}`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              // Completion screen
              <div className="bg-slate-950/60 border border-emerald-500/20 rounded-2xl p-6 text-center space-y-4">
                <div className="mx-auto w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-zinc-100 text-lg">Urge Defused!</h4>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                  Excellent work. You completed the Stroop test with a score of <strong className="text-emerald-400">{stroopScore} correct matches</strong>. Your prefrontal cortex has successfully redirected its neural focus.
                </p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={startStroopGame}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-4 py-2 rounded-lg font-semibold cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Replay Game
                  </button>
                  <button
                    onClick={onClose}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-5 py-2 rounded-lg font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Finish Flow
                  </button>
                </div>
              </div>
            )}

            {/* Back Button */}
            <div className="pt-4 border-t border-zinc-800/40">
              <button
                onClick={() => setPhase('REMIND')}
                className="w-full bg-zinc-800 hover:bg-zinc-750 text-zinc-400 hover:text-zinc-200 font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                Back to Why Vault
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
