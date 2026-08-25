"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useSound, useHaptics } from "@/src/hooks/use-sound";
import { useState, useEffect, useMemo } from "react";
import { cn } from "@/src/lib/utils";

const S = {
  bg: "#fef9ee",
  surface: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
  surfaceContainerHighest: "#e7e2d8",
  onBg: "#1d1c16",
  onSurface: "#1d1c16",
  onSurfaceVar: "#494740",
  outlineVar: "#cbc6bd",
  primary: "#000000",
  onPrimary: "#ffffff",
  error: "#ba1a1a",
  onError: "#ffffff",
};

export default function DiscussionPhase() {
  const { gameState, startVoting } = useGameStore();
  const playSound = useSound();
  const vibrate = useHaptics();

  // Shuffle players once when component mounts to determine speaking order
  const speakingOrder = useMemo(() => {
    const players = [...gameState.players];
    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [players[i], players[j]] = [players[j], players[i]];
    }
    return players;
  }, [gameState.players]);

  const [currentSpeakerIndex, setCurrentSpeakerIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(gameState.timerDuration);

  const isTimed = gameState.timerDuration > 0;
  const currentSpeaker = speakingOrder[currentSpeakerIndex];
  const isLastSpeaker = currentSpeakerIndex === speakingOrder.length - 1;

  // Timer logic
  useEffect(() => {
    if (!isTimed || timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        const next = prev - 1;
        if (next <= 5 && next > 0) {
          playSound("tick");
          vibrate(20);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [isTimed, timeLeft, playSound, vibrate]);

  // Reset timer when speaker changes
  useEffect(() => {
    if (isTimed) {
      setTimeLeft(gameState.timerDuration);
    }
  }, [currentSpeakerIndex, isTimed, gameState.timerDuration]);

  const handleNextSpeaker = () => {
    playSound("pop");
    vibrate(30);
    if (!isLastSpeaker) {
      setCurrentSpeakerIndex(prev => prev + 1);
    } else {
      startVoting();
    }
  };

  const timerPercentage = isTimed
    ? (timeLeft / gameState.timerDuration) * 100
    : 100;
  
  // Calculate SVG stroke dashoffset (circumference = 2 * pi * r = ~283 for r=45)
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (timerPercentage / 100) * circumference;

  const isDanger = isTimed && timeLeft <= 5 && timeLeft > 0;

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center p-6"
      style={{ backgroundColor: S.bg, color: S.onBg, fontFamily: "Inter, sans-serif" }}
    >
      <main className="w-full max-w-[480px] flex flex-col justify-between h-[100dvh] relative z-10 py-12">
        <div className="flex-grow flex flex-col items-center justify-center text-center space-y-8 w-full">
          
          {/* Circular Timer */}
          <div className="relative w-[180px] h-[180px] flex items-center justify-center mb-4">
            {isTimed ? (
              <>
                <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50" cy="50" r="45" fill="transparent" strokeWidth="8"
                    style={{ stroke: S.outlineVar }}
                  />
                  <circle
                    cx="50" cy="50" r="45" fill="transparent" strokeWidth="8"
                    strokeLinecap="round"
                    style={{
                      stroke: isDanger ? S.error : S.primary,
                      strokeDasharray: circumference,
                      strokeDashoffset: strokeDashoffset,
                      transition: "stroke-dashoffset 1s linear",
                    }}
                  />
                </svg>
                <div
                  className={cn(
                    "absolute flex flex-col items-center justify-center transition-colors duration-300",
                    isDanger && "animate-pulse"
                  )}
                  style={{ color: isDanger ? S.error : S.primary }}
                >
                  <span className="font-display text-[48px] font-bold leading-none">
                    {timeLeft}
                  </span>
                  <span className="text-[11px] uppercase tracking-widest font-semibold mt-1 opacity-70">
                    Seconds
                  </span>
                </div>
              </>
            ) : (
              <div
                className="flex flex-col items-center justify-center w-full h-full rounded-full border-8"
                style={{ borderColor: S.outlineVar, color: S.onSurfaceVar }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 48 }}>
                  all_inclusive
                </span>
                <span className="text-[11px] uppercase tracking-widest font-semibold mt-2">
                  Untimed
                </span>
              </div>
            )}
          </div>

          {/* Now Speaking Section */}
          <div className="flex flex-col items-center w-full space-y-4">
            <p className="text-[13px] font-medium uppercase tracking-widest" style={{ color: S.onSurfaceVar }}>
              Now Speaking
            </p>
            <h2 className="text-[38px] font-bold tracking-tight" style={{ color: S.primary }}>
              {currentSpeaker?.name}
            </h2>

            {/* Speaker Queue Dots */}
            <div className="flex items-center space-x-2 my-4">
              {speakingOrder.map((player, idx) => (
                <div
                  key={player.id}
                  className="w-3 h-3 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: idx === currentSpeakerIndex 
                      ? S.primary 
                      : (idx < currentSpeakerIndex ? S.outlineVar : S.surfaceContainerHigh)
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleNextSpeaker}
              className="px-6 py-3 rounded-full flex items-center space-x-2 transition-all active:translate-y-[1px]"
              style={{
                backgroundColor: S.surfaceContainerHigh,
                border: `1px solid ${S.outlineVar}`,
                color: S.onSurface,
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
              }}
            >
              <span className="font-medium text-[15px]">
                {isLastSpeaker ? "VOTE NOW" : "NEXT SPEAKER"}
              </span>
              <span className="material-symbols-outlined text-[18px]">
                {isLastSpeaker ? "how_to_vote" : "arrow_forward"}
              </span>
            </button>
          </div>

        </div>

        {/* Bottom Fixed Action Area */}
        <div className="w-full pt-8 pb-4">
          <button
            onClick={() => {
              playSound("pop");
              vibrate(30);
              startVoting();
            }}
            className="w-full h-[52px] rounded-lg flex items-center justify-center space-x-2 transition-all active:translate-y-[1px] opacity-80 hover:opacity-100"
            style={{
              backgroundColor: S.surfaceContainerHighest,
              color: S.onSurface,
            }}
          >
            <span className="material-symbols-outlined text-[20px]">
              flag
            </span>
            <span className="font-semibold text-[17px]">
              End Discussion Early
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
