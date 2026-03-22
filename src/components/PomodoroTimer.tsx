
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Trophy,
  Zap,
  Flame,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task } from '../types';
import PouMascot from './PouMascot';

interface PomodoroTimerProps {
  onComplete?: (duration: number) => void;
  currentTask?: Task;
}

const AMBIENT_SOUNDS = [
  { id: 'none', name: 'None', url: null },
  { id: 'rain', name: 'Rain', url: 'https://assets.mixkit.co/active_storage/sfx/2431/2431-preview.mp3' },
  { id: 'waves', name: 'Waves', url: 'https://assets.mixkit.co/active_storage/sfx/1184/1184-preview.mp3' }, // Gentle beach waves
];

export default function PomodoroTimer({ onComplete, currentTask }: PomodoroTimerProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [sessionCount, setSessionCount] = useState(0);
  const [isMinimal, setIsMinimal] = useState(false);
  const [selectedSound, setSelectedSound] = useState('none');
  const [showReward, setShowReward] = useState(false);
  const [showXpToast, setShowXpToast] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const notificationAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const playNotificationSound = () => {
    if (notificationAudioRef.current) {
      notificationAudioRef.current.currentTime = 0;
      notificationAudioRef.current.play().catch(e => console.error("Error playing notification sound:", e));
    }
  };

  const sendNotification = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
        silent: false
      });
    }
    playNotificationSound();
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.4; // Set a gentle default volume

    if (selectedSound === 'none') {
      audio.pause();
      return;
    }

    // When sound changes, load and play
    audio.load();
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.warn("Initial playback failed (likely autoplay restriction):", error);
      });
    }
  }, [selectedSound]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isActive && selectedSound !== 'none') {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.warn("Timer start playback failed:", error);
        });
      }
    } else if (!isActive) {
      audio.pause();
    }
  }, [isActive]);

  const handleComplete = () => {
    setIsActive(false);
    if (mode === 'work') {
      sendNotification("Focus Session Complete!", "Time for a well-deserved break! 🥔");
      onComplete?.(25);
      setSessionCount(prev => prev + 1);
      setShowReward(true);
      setShowXpToast(true);
      setTimeout(() => setShowXpToast(false), 3000);
      setMode('break');
      setTimeLeft(5 * 60);
    } else {
      sendNotification("Break Over!", "Ready to get back into the flow? ⚡");
      setMode('work');
      setTimeLeft(25 * 60);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = mode === 'work' ? 25 * 60 : 5 * 60;
  const progress = (totalTime - timeLeft) / totalTime;

  return (
    <div className={`flex flex-col items-center justify-center transition-all duration-500 ${isMinimal ? 'fixed inset-0 bg-white z-[300] p-8' : 'gap-8 py-8'}`}>
      <audio 
        ref={audioRef} 
        loop 
        preload="auto"
        src={AMBIENT_SOUNDS.find(s => s.id === selectedSound)?.url || undefined} 
      />
      <audio 
        ref={notificationAudioRef} 
        preload="auto"
        src="https://www.myinstants.com/media/sounds/john-pork-is-calling.mp3" 
      />

      <AnimatePresence>
        {showXpToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[500] bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-2xl flex items-center gap-2"
          >
            <Sparkles size={20} className="text-yellow-400" />
            <span>+50 XP GAINED!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReward && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[400] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-white rounded-[2.5rem] p-10 text-center max-w-sm w-full shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[4rem] -mr-8 -mt-8 flex items-center justify-center pt-8 pr-8">
                <PouMascot streak={0} xp={0} level={0} dailyProgress={0} state="happy" />
              </div>
              <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy size={48} className="text-yellow-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Focus Complete!</h2>
              <p className="text-slate-500 mb-8">You've earned 50 XP and kept your streak alive. Time for a well-deserved break!</p>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <Zap size={20} className="text-indigo-600" />
                    <span className="font-bold text-slate-700">+50 XP</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Flame size={20} className="text-orange-500" />
                    <span className="font-bold text-slate-700">+1 Day</span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowReward(false)}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all"
                >
                  Awesome
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Mode Toggle */}
      {!showReward && (
        <button 
          onClick={() => setIsMinimal(!isMinimal)}
          className={`absolute top-8 right-8 p-3 rounded-2xl transition-all ${isMinimal ? 'bg-slate-100 text-slate-500' : 'bg-white border border-slate-200 text-slate-400'}`}
        >
          {isMinimal ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      )}

      {/* Current Task Display */}
      <AnimatePresence>
        {currentTask && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-4"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 block mb-2">Currently Focusing On</span>
            <h3 className="text-2xl font-bold text-slate-900 leading-tight max-w-md mx-auto">{currentTask.title}</h3>
            {currentTask.first_step && (
              <p className="text-slate-400 text-sm mt-2">Next: {currentTask.first_step}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative w-72 h-72 flex items-center justify-center">
        {/* Progress Circle */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="144"
            cy="144"
            r="136"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-100"
          />
          <motion.circle
            cx="144"
            cy="144"
            r="136"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray="854"
            initial={{ strokeDashoffset: 854 }}
            animate={{ strokeDashoffset: 854 * (1 - progress) }}
            strokeLinecap="round"
            className={mode === 'work' ? "text-indigo-600" : "text-emerald-500"}
          />
        </svg>

        <div className="text-center z-10">
          <span className="text-7xl font-mono font-bold tracking-tighter text-slate-900">
            {formatTime(timeLeft)}
          </span>
          <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-[10px]">
            {mode === 'work' ? 'Deep Work Session' : 'Short Break'}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 w-full max-w-xs">
        {/* Sound Selection */}
        {!isMinimal && (
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl w-full">
            {AMBIENT_SOUNDS.map(sound => (
              <button
                key={sound.id}
                onClick={() => setSelectedSound(sound.id)}
                className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${
                  selectedSound === sound.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {sound.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-6">
          <button 
            onClick={resetTimer}
            className="p-4 rounded-2xl bg-slate-100 text-slate-400 hover:bg-slate-200 transition-all"
          >
            <RotateCcw size={20} />
          </button>
          
          <button 
            onClick={toggleTimer}
            className={`w-24 h-24 rounded-[2rem] flex items-center justify-center shadow-2xl transition-all active:scale-95 ${
              isActive 
                ? 'bg-slate-900 text-white shadow-slate-200' 
                : 'bg-indigo-600 text-white shadow-indigo-200'
            }`}
          >
            {isActive ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={handleComplete}
            className="p-4 rounded-2xl bg-slate-100 text-slate-400 hover:bg-slate-200 transition-all"
          >
            <SkipForward size={20} />
          </button>
        </div>

        {!isMinimal && (
          <div className="flex gap-3">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${i < sessionCount % 4 ? 'bg-indigo-600 scale-125' : 'bg-slate-200'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
