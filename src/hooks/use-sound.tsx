"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useCallback, useRef } from "react";

export type SoundEffect =
  | "flip"
  | "start"
  | "vote"
  | "tick"
  | "win"
  | "lose"
  | "pop";

export function useSound() {
  const { gameState } = useGameStore();
  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playTone = useCallback((freq: number, type: OscillatorType, duration: number, vol = 0.1, sweep = 0) => {
    const ctx = initAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    
    // Frequency sweep for dynamic sounds
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (sweep !== 0) {
      osc.frequency.exponentialRampToValueAtTime(freq * sweep, ctx.currentTime + duration);
    }

    // ADSR envelope (simple)
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.05); // attack
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration); // decay/release

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }, []);

  const play = useCallback(
    (effect: SoundEffect) => {
      if (!gameState.soundEnabled) return;

      try {
        switch (effect) {
          case "flip": // Quick card flip
            playTone(400, "sine", 0.1, 0.2);
            setTimeout(() => playTone(500, "sine", 0.1, 0.1), 50);
            break;
          case "vote": // Solid tap
            playTone(300, "triangle", 0.15, 0.3, 0.5);
            break;
          case "tick": // Timer tick
            playTone(800, "sine", 0.05, 0.05);
            break;
          case "pop": // UI bubble
            playTone(600, "sine", 0.1, 0.1, 1.2);
            break;
          case "start": // Game start chime
            playTone(440, "sine", 0.4, 0.2);
            setTimeout(() => playTone(554, "sine", 0.4, 0.2), 150);
            setTimeout(() => playTone(659, "sine", 0.6, 0.2), 300);
            break;
          case "win": // Happy chord
            playTone(523.25, "sine", 0.5, 0.2);
            playTone(659.25, "sine", 0.5, 0.2);
            playTone(783.99, "sine", 0.5, 0.2);
            break;
          case "lose": // Sad trombone
            playTone(300, "sawtooth", 0.5, 0.2, 0.8);
            setTimeout(() => playTone(250, "sawtooth", 0.5, 0.2, 0.8), 300);
            break;
        }
      } catch {
        // Ignore audio playback errors (e.g. if AudioContext requires user interaction)
      }
    },
    [gameState.soundEnabled, playTone]
  );

  return play;
}

export function useHaptics() {
  const { gameState } = useGameStore();

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (!gameState.hapticsEnabled) return;
      if (typeof window !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate(pattern);
        } catch {
          // Ignore if unsupported
        }
      }
    },
    [gameState.hapticsEnabled]
  );

  return vibrate;
}
