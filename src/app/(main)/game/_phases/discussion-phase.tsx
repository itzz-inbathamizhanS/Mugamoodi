"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

// Stitch palette
const S = {
  bg: "#fef9ee",
  surface: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
  onBg: "#1d1c16",
  onSurfaceVar: "#494740",
  outlineVar: "#cbc6bd",
  primary: "#000000",
  onPrimary: "#ffffff",
  error: "#C0392B",
  onError: "#ffffff",
};

export default function DiscussionPhase() {
  const { gameState, endGame } = useGameStore();
  const t = useTranslations("DiscussionPhase");

  const startPlayer = useMemo(() => {
    const idx = Math.floor(Math.random() * gameState.players.length);
    return gameState.players[idx];
  }, [gameState.players]);

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: S.bg, color: S.onBg, fontFamily: "Inter, sans-serif" }}
    >
      <main
        className="w-full flex flex-col justify-between"
        style={{ maxWidth: 480, minHeight: "100dvh" }}
      >
        <div className="flex-grow" />

        {/* Center Block */}
        <section className="flex flex-col items-center text-center" style={{ gap: 16, marginBottom: 32 }}>
          {/* Pulsing play icon */}
          <div
            className="animate-pulse"
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              backgroundColor: S.primary,
              color: S.onPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 8,
              boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 36 }}>
              forum
            </span>
          </div>

          <h1 style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.01em", color: S.primary }}>
            {t("sayYourWords")}
          </h1>
          <p style={{ fontSize: 17, lineHeight: "26px", color: S.onSurfaceVar, maxWidth: "80%" }}>
            Each player says ONE word related to the secret word.
          </p>
        </section>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: S.outlineVar, opacity: 0.5, marginBottom: 24 }} />

        {/* Start With */}
        <section className="flex flex-col items-center text-center" style={{ gap: 8, marginBottom: 32 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: S.onSurfaceVar,
            }}
          >
            Start with:
          </p>
          <div
            style={{
              backgroundColor: S.surfaceContainerHigh,
              borderRadius: 12,
              padding: "12px 24px",
              border: `1px solid ${S.outlineVar}`,
              boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
              minWidth: 200,
            }}
          >
            <p style={{ fontSize: 24, fontWeight: 600, color: S.primary }}>
              {startPlayer?.name}
            </p>
          </div>
        </section>

        <div className="flex-grow" />

        {/* Bottom Button */}
        <div
          className="w-full sticky bottom-0"
          style={{
            paddingTop: 16,
            paddingBottom: 24,
            background: `linear-gradient(to top, ${S.bg} 70%, transparent)`,
          }}
        >
          <button
            onClick={endGame}
            className="w-full flex items-center justify-center transition-all active:translate-y-[1px]"
            style={{
              height: 52,
              backgroundColor: S.error,
              color: S.onError,
              borderRadius: 8,
              fontSize: 17,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              gap: 8,
              boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
              warning
            </span>
            {t("revealImpostor")}
          </button>
        </div>
      </main>
    </div>
  );
}
