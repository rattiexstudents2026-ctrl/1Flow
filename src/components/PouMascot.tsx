
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Flame, Trophy, Zap } from 'lucide-react';

interface PouMascotProps {
  streak: number;
  xp: number;
  level: number;
  dailyProgress: number;
  state?: 'idle' | 'working' | 'happy' | 'proud';
  accessory?: 'none' | 'sunglasses' | 'hat' | 'gold_chain';
}

const MOTIVATIONAL_MESSAGES = [
  "Let's go! 🚀",
  "Focus mode: ON. ⚡",
  "One more? You got this. 🥔",
  "Good session! Proud of you. ✨",
  "Keep that streak alive! 🔥",
  "Ready to crush it? 🏆",
  "Stay in the flow. 🌊",
];

export default function PouMascot({ streak, xp, level, dailyProgress, state = 'idle', accessory = 'none' }: PouMascotProps) {
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [isBlinking, setIsBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 200);
    }, 4000 + Math.random() * 3000);

    const moveInterval = setInterval(() => {
      if (state === 'idle') {
        setEyeOffset({
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2
        });
      } else {
        setEyeOffset({ x: 0, y: 0 });
      }
    }, 3000);

    return () => {
      clearInterval(blinkInterval);
      clearInterval(moveInterval);
    };
  }, [state]);

  useEffect(() => {
    // Show a message every now and then
    const interval = setInterval(() => {
      if (!showMessage) {
        const randomMessage = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
        setMessage(randomMessage);
        setShowMessage(true);
        
        // Hide message after 8 seconds
        setTimeout(() => setShowMessage(false), 8000);
      }
    }, 45000); // Every 45 seconds

    return () => clearInterval(interval);
  }, [showMessage]);

  const triggerManualMessage = () => {
    const randomMessage = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
    setMessage(randomMessage);
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), 5000);
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Speech Bubble */}
      <AnimatePresence>
        {showMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-14 left-1/2 -translate-x-1/2 w-36 bg-white border border-slate-100 shadow-xl rounded-xl p-2 z-[100]"
          >
            <p className="text-[10px] font-medium text-slate-700 leading-tight">{message}</p>
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-l border-t border-slate-100 rotate-45"></div>
            <button 
              onClick={() => setShowMessage(false)}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 shadow-sm"
            >
              <X size={8} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pou Mascot */}
      <motion.div 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={triggerManualMessage}
        className="cursor-pointer relative"
      >
        <div className="w-8 h-8 bg-transparent flex items-center justify-center overflow-visible">
          {/* Minimalist Premium Pou */}
          <svg viewBox="0 0 100 100" className="w-8 h-8 drop-shadow-lg">
            <defs>
              <linearGradient id="pouGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8b5a2b" />
                <stop offset="100%" stopColor="#7c4a32" />
              </linearGradient>
            </defs>
            {/* Body (Smooth shape with soft gradient) */}
            <path 
              d="M50 15 C30 15 15 45 15 70 C15 85 30 95 50 95 C70 95 85 85 85 70 C85 45 70 15 50 15 Z" 
              fill="url(#pouGradient)" 
            />
            
            {/* Eyes */}
            <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
              {isBlinking ? (
                <>
                  <line x1="28" y1="58" x2="48" y2="58" stroke="#5d3a1b" strokeWidth="3" strokeLinecap="round" />
                  <line x1="52" y1="58" x2="72" y2="58" stroke="#5d3a1b" strokeWidth="3" strokeLinecap="round" />
                </>
              ) : (
                <>
                  {/* Left Eye */}
                  <circle cx="38" cy="58" r="12" fill="white" />
                  <circle cx="38" cy="58" r={state === 'working' ? "6" : "8.5"} fill="#1a1a1a" />
                  <circle cx="41.5" cy="53.5" r="3.5" fill="white" opacity="0.95" />
                  <circle cx="36" cy="62" r="1.5" fill="white" opacity="0.4" />
                  
                  {/* Right Eye */}
                  <circle cx="62" cy="58" r="12" fill="white" />
                  <circle cx="62" cy="58" r={state === 'working' ? "6" : "8.5"} fill="#1a1a1a" />
                  <circle cx="65.5" cy="53.5" r="3.5" fill="white" opacity="0.95" />
                  <circle cx="60" cy="62" r="1.5" fill="white" opacity="0.4" />
                </>
              )}
            </g>

            {/* Accessories */}
            {accessory === 'sunglasses' && (
              <path d="M20 55 L80 55 L80 65 L70 65 L70 60 L30 60 L30 65 L20 65 Z" fill="#111" />
            )}
            {accessory === 'hat' && (
              <path d="M20 30 Q50 10 80 30 L80 40 L20 40 Z" fill="#333" />
            )}
            {accessory === 'gold_chain' && (
              <path d="M30 85 Q50 95 70 85" fill="none" stroke="#ffd700" strokeWidth="3" strokeLinecap="round" />
            )}

            {/* Smile (Subtle and friendly) */}
            <path 
              d={state === 'happy' || state === 'proud' ? "M35 75 Q50 88 65 75" : "M43 78 Q50 82 57 78"} 
              fill="none" 
              stroke="#5d3a1b" 
              strokeWidth="3" 
              strokeLinecap="round" 
              opacity="0.8"
            />
          </svg>
        </div>
        
        {/* Streak Badge */}
        <div className="absolute -bottom-1 -right-1 bg-orange-500 text-white px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-md border border-white">
          <Flame size={8} fill="currentColor" />
          <span className="text-[8px] font-bold">{streak}</span>
        </div>
      </motion.div>

      {/* Progress Widget Mini (Optional, user said small and not taking up space) */}
      {/* I'll keep it but make it even smaller or remove if it feels too much */}
    </div>
  );
}
