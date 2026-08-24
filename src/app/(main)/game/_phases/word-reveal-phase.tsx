"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useTranslations } from "next-intl";
import { useState } from "react";

const S = {
  bg: "#fef9ee",
  darkBg: "#1A1916",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
  surfaceLowest: "#ffffff",
  surfaceVariant: "#e7e2d8",
  onBg: "#1d1c16",
  onSurfaceVar: "#494740",
  outlineVar: "#cbc6bd",
  primary: "#000000",
  onPrimary: "#ffffff",
  primaryFixed: "#e6e2dc",
  successSoft: "#E8F5E9",
  onSuccess: "#2E7D32",
  error: "#ba1a1a",
  onError: "#ffffff",
  errorContainer: "#ffdad6",
  onErrorContainer: "#93000a",
};

export default function WordRevealPhase() {
  const { gameState, nextRevealPlayer, startDiscussion } = useGameStore();
  const t = useTranslations("WordRevealPhase");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [revealedPlayers, setRevealedPlayers] = useState<number[]>([]);

  const allRevealed = revealedPlayers.length >= gameState.players.length;

  const handleCardSelect = (index: number) => {
    if (revealedPlayers.includes(index)) return;
    setSelectedIndex(index);
    setIsFlipped(false);
    window.scrollTo(0, 0);
  };

  const handleFlip = () => {
    if (!isFlipped) setIsFlipped(true);
  };

  const handleDone = () => {
    if (selectedIndex === null) return;
    const next = [...revealedPlayers, selectedIndex];
    setRevealedPlayers(next);
    nextRevealPlayer();
    setSelectedIndex(null);
    setIsFlipped(false);
  };

  const player =
    selectedIndex !== null ? gameState.players[selectedIndex] : null;
  const isImpostor = player?.role === "impostor";
  const hints = gameState.currentHints ?? [];
  const randomHint =
    hints.length > 0 ? hints[Math.floor(Math.random() * hints.length)] : null;

  // ── Private card view ───────────────────────────────────────────────────────
  if (selectedIndex !== null) {
    return (
      <div
        className="flex h-dvh w-full items-center justify-center overflow-hidden"
        style={{ backgroundColor: S.darkBg, fontFamily: "Inter, sans-serif" }}
      >
        {/* Ambient glow */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "120%",
            height: "120%",
            background:
              "radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(26,25,22,0) 70%)",
            pointerEvents: "none",
          }}
        />

        <main
          className="mg-card-reveal relative flex w-full flex-col items-center justify-center px-6"
          style={{ maxWidth: 480 }}
        >
          {/* Privacy note */}
          <div
            className="mb-4 flex items-center gap-2 opacity-80"
            style={{ color: S.primaryFixed, fontSize: 13, fontWeight: 500 }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 16 }}
            >
              visibility_off
            </span>
            Keep this screen hidden
          </div>

          {/* The card */}
          <div
            onClick={!isFlipped ? handleFlip : undefined}
            style={{
              width: "100%",
              backgroundColor: S.surfaceLowest,
              borderRadius: 24,
              padding: 32,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: 420,
              boxShadow: `inset 0 2px 4px rgba(255,255,255,0.8), 0 8px 32px rgba(0,0,0,0.5)`,
              border: `1px solid ${S.surfaceVariant}`,
              position: "relative",
              overflow: "hidden",
              cursor: isFlipped ? "default" : "pointer",
            }}
          >
            {/* Linen texture overlay */}
            <div
              className="mg-linen absolute inset-0"
              style={{ pointerEvents: "none" }}
            />

            {!isFlipped ? (
              /* Back of card — tap to reveal */
              <div
                className="z-10 flex flex-grow flex-col items-center justify-center text-center"
                style={{ gap: 16 }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 64, color: S.onSurfaceVar }}
                >
                  visibility
                </span>
                <p style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>
                  Ready to reveal?
                </p>
                <p style={{ fontSize: 13, color: S.onSurfaceVar }}>
                  Tap to flip
                </p>
              </div>
            ) : (
              /* Front of card */
              <>
                {/* Role badge */}
                <div className="z-10 flex w-full flex-col items-center text-center">
                  <div
                    style={{
                      backgroundColor: isImpostor
                        ? S.errorContainer
                        : S.successSoft,
                      color: isImpostor ? S.onErrorContainer : S.onSuccess,
                      padding: "4px 16px",
                      borderRadius: 9999,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {isImpostor ? "IMPOSTOR" : "PLAYER"}
                  </div>
                </div>

                {/* Word / impostor content */}
                <div
                  className="z-10 flex w-full flex-grow flex-col items-center justify-center text-center"
                  style={{ gap: 16, marginTop: 32, marginBottom: 32 }}
                >
                  {isImpostor ? (
                    <>
                      <p style={{ fontSize: 15, color: S.onSurfaceVar }}>
                        You don&apos;t know the word.
                      </p>
                      <h1
                        style={{
                          fontSize: 30,
                          fontWeight: 700,
                          letterSpacing: "-0.01em",
                          color: S.onBg,
                        }}
                      >
                        Blend in.
                      </h1>
                      {gameState.showHintsToImpostors !== false &&
                        randomHint && (
                          <div style={{ marginTop: 8 }}>
                            <p
                              style={{
                                fontSize: 11,
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                color: S.onSurfaceVar,
                                marginBottom: 6,
                              }}
                            >
                              Your hint:
                            </p>
                            <span
                              style={{
                                backgroundColor: "#FFF3E0",
                                color: "#B5530A",
                                padding: "4px 12px",
                                borderRadius: 9999,
                                fontSize: 13,
                                fontWeight: 600,
                              }}
                            >
                              {randomHint}
                            </span>
                          </div>
                        )}
                    </>
                  ) : (
                    <>
                      <p style={{ fontSize: 15, color: S.onSurfaceVar }}>
                        Your word is:
                      </p>
                      <h1
                        style={{
                          fontSize: 44,
                          fontWeight: 800,
                          letterSpacing: "-0.02em",
                          lineHeight: "1.1",
                          color: S.onBg,
                          textTransform: "uppercase",
                          wordBreak: "break-word",
                          width: "100%",
                          padding: "0 8px",
                          textAlign: "center",
                        }}
                      >
                        {gameState.currentWord}
                      </h1>
                      <div
                        style={{
                          height: 4,
                          width: 64,
                          backgroundColor: S.primary,
                          borderRadius: 9999,
                          marginTop: 16,
                          opacity: 0.2,
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Done button */}
                <div className="z-10 w-full" style={{ marginTop: "auto" }}>
                  <button
                    onClick={handleDone}
                    className="flex w-full items-center justify-center gap-3 transition-all active:translate-y-[2px]"
                    style={{
                      height: 56,
                      backgroundColor: S.primary,
                      color: S.onPrimary,
                      borderRadius: 12,
                      fontSize: 20,
                      fontWeight: 600,
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }}
                  >
                    DONE
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 20 }}
                    >
                      arrow_forward
                    </span>
                  </button>
                  <p
                    style={{
                      textAlign: "center",
                      fontSize: 13,
                      color: S.onSurfaceVar,
                      marginTop: 16,
                      opacity: 0.6,
                    }}
                  >
                    Tap done before passing
                  </p>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ── Player grid ─────────────────────────────────────────────────────────────
  return (
    <div
      className="flex min-h-dvh flex-col"
      style={{
        backgroundColor: S.bg,
        color: S.onBg,
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex h-14 w-full items-center border-b"
        style={{ backgroundColor: S.bg, borderColor: S.outlineVar }}
      >
        <div
          className="flex w-full items-center justify-between px-6"
          style={{ maxWidth: 480, margin: "0 auto" }}
        >
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: S.primary,
            }}
          >
            Mugamoodi
          </h1>
          <span
            className="material-symbols-outlined"
            style={{ color: S.primary, fontSize: 24, cursor: "pointer" }}
          >
            settings
          </span>
        </div>
      </header>

      {/* Main */}
      <main
        className="mx-auto w-full flex-grow px-6 py-8"
        style={{ maxWidth: 480 }}
      >
        {/* Instruction */}
        <div
          className="mb-8 flex flex-col items-center text-center"
          style={{ gap: 8 }}
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1"
            style={{
              backgroundColor: S.surfaceContainer,
              borderColor: S.outlineVar,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: S.onSurfaceVar,
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 14 }}
            >
              group
            </span>
            {revealedPlayers.length} OF {gameState.players.length} PLAYERS
            REVEALED
          </div>

          <h2
            style={{
              fontSize: 24,
              fontWeight: 600,
              marginTop: 16,
              color: S.onBg,
            }}
          >
            Each player tap your name
          </h2>
          <p style={{ fontSize: 15, color: S.onSurfaceVar }}>
            Pass the phone carefully. Do not let others see your word.
          </p>
        </div>

        {/* Player grid */}
        <div className="mt-4 grid grid-cols-2" style={{ gap: 16 }}>
          {gameState.players.map((player, i) => {
            const done = revealedPlayers.includes(i);
            return (
              <button
                key={player.id}
                onClick={() => !done && handleCardSelect(i)}
                disabled={done}
                className="relative flex flex-col items-center justify-center rounded-xl border transition-all"
                style={{
                  aspectRatio: "1",
                  padding: 16,
                  backgroundColor: done ? S.surfaceContainer : S.surfaceLowest,
                  borderColor: S.outlineVar,
                  opacity: done ? 0.6 : 1,
                  cursor: done ? "default" : "pointer",
                  boxShadow: done
                    ? "none"
                    : "0 2px 8px -2px rgba(0,0,0,0.05), 0 1px 4px -1px rgba(0,0,0,0.02)",
                }}
              >
                {done && (
                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      color: S.primary,
                    }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{
                        fontSize: 20,
                        fontVariationSettings: "'FILL' 1",
                      }}
                    >
                      check_circle
                    </span>
                  </div>
                )}
                {/* Avatar circle */}
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    backgroundColor: done
                      ? S.surfaceContainerHigh
                      : S.surfaceContainer,
                    border: `1px solid ${S.outlineVar}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                    color: done ? S.onSurfaceVar : S.primary,
                  }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 22 }}
                  >
                    {done ? "person" : "visibility"}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: done ? S.onSurfaceVar : S.onBg,
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    textAlign: "center",
                  }}
                >
                  {player.name}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    color: done ? S.onSurfaceVar : S.primary,
                    marginTop: 4,
                  }}
                >
                  {done ? "✓ Done" : "TAP TO REVEAL"}
                </span>
              </button>
            );
          })}
        </div>

        {/* All revealed — start discussion */}
        {allRevealed && (
          <div style={{ marginTop: 32 }}>
            <button
              onClick={startDiscussion}
              className="flex w-full items-center justify-center gap-2 transition-all active:translate-y-[1px]"
              style={{
                height: 52,
                backgroundColor: S.primary,
                color: S.onPrimary,
                borderRadius: 8,
                fontSize: 17,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 20 }}
              >
                forum
              </span>
              {t("startDiscussion")}
            </button>
          </div>
        )}

        <div style={{ height: 80 }} />
      </main>
    </div>
  );
}
