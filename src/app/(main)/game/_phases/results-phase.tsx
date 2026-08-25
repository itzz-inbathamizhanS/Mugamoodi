"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useSound, useHaptics } from "@/src/hooks/use-sound";
import { useTranslations } from "next-intl";
import { useState, useMemo, useEffect, useCallback } from "react";

const S = {
  bg: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerLow: "#f9f3e9",
  surfaceContainerHigh: "#ede8dd",
  surfaceLowest: "#ffffff",
  surface: "#fef9ee",
  onBg: "#1d1c16",
  onSurfaceVar: "#494740",
  outlineVar: "#cbc6bd",
  outline: "#7a776f",
  primary: "#000000",
  onPrimary: "#ffffff",
  error: "#ba1a1a",
  onError: "#ffffff",
  errorContainer: "#ffdad6",
  onErrorContainer: "#93000a",
};

// Simple confetti component
function Confetti({ show }: { show: boolean }) {
  useEffect(() => {
    if (!show) return;
    const container = document.getElementById("confetti-container");
    if (!container) return;

    const colors = [
      "#f44336", "#e91e63", "#9c27b0", "#3f51b5",
      "#2196f3", "#4CAF50", "#FFEB3B", "#FF9800",
    ];

    for (let i = 0; i < 80; i++) {
      const el = document.createElement("div");
      el.style.position = "absolute";
      el.style.width = "10px";
      el.style.height = "10px";
      el.style.left = `${Math.random() * 100}%`;
      el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      el.style.opacity = "0";
      const dur = Math.random() * 3 + 2;
      const delay = Math.random() * 2;
      el.style.animation = `confettiFall ${dur}s ease-in ${delay}s forwards`;
      container.appendChild(el);
      setTimeout(() => el.remove(), (dur + delay) * 1000);
    }
  }, [show]);

  if (!show) return null;

  return (
    <>
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
      <div
        id="confetti-container"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 100,
          overflow: "hidden",
        }}
      />
    </>
  );
}

export function ResultsPhase() {
  const { gameState, newGame, setPhase, nextRound } = useGameStore();
  const t = useTranslations("ResultsPhase");
  const tSetup = useTranslations("SetupPhase");
  const playSound = useSound();
  const vibrate = useHaptics();

  const [scoreboardOpen, setScoreboardOpen] = useState(true);
  const [rolesOpen, setRolesOpen] = useState(false);

  const impostors = gameState.players.filter(p => p.role === "impostor");
  const others = gameState.players.filter(p => p.role !== "impostor");
  const impostorIds = useMemo(
    () => new Set(impostors.map(p => p.id)),
    [impostors],
  );

  // Vote tally
  const voteCounts = useMemo(() => {
    const counts: Record<number, { count: number; voters: number[] }> = {};
    Object.entries(gameState.votes).forEach(([voterId, suspectId]) => {
      if (!counts[suspectId]) counts[suspectId] = { count: 0, voters: [] };
      counts[suspectId].count++;
      counts[suspectId].voters.push(Number(voterId));
    });
    return counts;
  }, [gameState.votes]);

  // Sort by vote count descending
  const sortedVotedPlayers = useMemo(() => {
    return Object.entries(voteCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .map(([id, data]) => ({
        player: gameState.players.find(p => p.id === Number(id)),
        ...data,
      }));
  }, [voteCounts, gameState.players]);

  // Was the impostor caught?
  const impostorCaught = useMemo(() => {
    if (sortedVotedPlayers.length === 0) return false;
    const topVotedId = sortedVotedPlayers[0]?.player?.id;
    return topVotedId !== undefined && impostorIds.has(topVotedId);
  }, [sortedVotedPlayers, impostorIds]);

  useEffect(() => {
    if (impostorCaught) {
      playSound("win");
      vibrate([100, 100, 100, 100]);
    } else {
      playSound("lose");
      vibrate([300, 100, 300]);
    }
  }, [impostorCaught, playSound, vibrate]);

  // Scores sorted descending
  const sortedScores = useMemo(() => {
    return gameState.players
      .map(p => ({
        player: p,
        total: gameState.scores[p.id] || 0,
        roundPts: gameState.roundScores[p.id] || 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [gameState.players, gameState.scores, gameState.roundScores]);

  const hasVotes = Object.keys(gameState.votes).length > 0;

  const getPlayerName = useCallback(
    (id: number) => gameState.players.find(p => p.id === id)?.name || "?",
    [gameState.players],
  );

  // Handle next round — we need to pass translation + locale
  const handleNextRound = useCallback(async () => {
    playSound("pop");
    vibrate(30);
    // Use a simple translation function and default locale for auto-start
    await nextRound(
      (key: string) => tSetup(key),
      "en",
    );
  }, [nextRound, tSetup, playSound, vibrate]);

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: S.bg, color: S.onBg, fontFamily: "Inter, sans-serif" }}
    >
      <Confetti show={impostorCaught} />

      {/* Header */}
      <header className="w-full flex justify-center items-center px-6 pt-6 pb-4">
        <h1 style={{ fontSize: 24, fontWeight: 600, color: S.onBg }}>
          {t("results")} · Round {gameState.round}
        </h1>
      </header>

      {/* Scrollable main */}
      <main
        className="flex-grow flex flex-col px-6 mx-auto w-full"
        style={{ maxWidth: 480, gap: 24, paddingBottom: 200 }}
      >
        {/* Word Block */}
        <section
          className="mg-animate-in mg-card-soft flex flex-col items-center justify-center text-center rounded-xl border p-8 relative"
          style={{ backgroundColor: S.surfaceContainer, borderColor: S.outlineVar }}
        >
          <span
            className="absolute top-4 right-4 px-2 py-1 rounded"
            style={{
              fontSize: 11, fontWeight: 600, letterSpacing: "0.05em",
              backgroundColor: S.surfaceContainerHigh, color: S.onSurfaceVar,
              textTransform: "uppercase",
            }}
          >
            {gameState.currentCategory}
          </span>
          <p
            style={{
              fontSize: 11, fontWeight: 600, letterSpacing: "0.05em",
              textTransform: "uppercase", color: S.onSurfaceVar, marginBottom: 8,
            }}
          >
            {t("theWordWas")}
          </p>
          <h2
            style={{
              fontSize: 38, fontWeight: 700, letterSpacing: "-0.02em",
              lineHeight: "44px", color: S.primary, textTransform: "uppercase",
            }}
          >
            {gameState.currentWord}
          </h2>
        </section>

        {/* Vote Results */}
        {hasVotes && (
          <section className="mg-animate-in mg-delay-1 flex flex-col" style={{ gap: 8 }}>
            {/* Banner */}
            <div
              className="py-2 px-4 rounded-lg text-center mb-2 mg-card-soft"
              style={{
                fontSize: 20, fontWeight: 600,
                backgroundColor: impostorCaught ? S.primary : S.error,
                color: S.onPrimary,
              }}
            >
              {impostorCaught ? "IMPOSTOR CAUGHT!" : "IMPOSTOR SURVIVED!"}
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>Votes</h3>
            <div className="flex flex-col" style={{ gap: 8 }}>
              {sortedVotedPlayers.map(({ player, count, voters }) => {
                if (!player) return null;
                const isImp = impostorIds.has(player.id);
                return (
                  <div
                    key={player.id}
                    className="flex items-center rounded-lg border"
                    style={{
                      padding: "8px 16px",
                      gap: 16,
                      backgroundColor: isImp ? `${S.errorContainer}80` : S.surfaceContainerLow,
                      borderColor: isImp ? `${S.error}30` : `${S.outlineVar}50`,
                    }}
                  >
                    <div
                      style={{
                        width: 40, height: 40, borderRadius: "50%",
                        backgroundColor: isImp ? S.error : S.surfaceContainerHigh,
                        color: isImp ? S.onError : S.onSurfaceVar,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        person
                      </span>
                    </div>
                    <div className="flex-grow">
                      <p style={{ fontSize: 17, color: S.onBg }}>{player.name}</p>
                      <div className="flex -space-x-2 mt-1">
                        {voters.map(vid => (
                          <div
                            key={vid}
                            style={{
                              width: 20, height: 20, borderRadius: "50%",
                              backgroundColor: impostorIds.has(vid) ? S.error : "#5e5f5c",
                              color: "#fff", display: "flex", alignItems: "center",
                              justifyContent: "center", fontSize: 10,
                              border: `2px solid ${S.surface}`,
                            }}
                          >
                            {getPlayerName(vid).charAt(0).toUpperCase()}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span style={{ fontSize: 20, fontWeight: 600, color: isImp ? S.error : S.onBg }}>
                        {count}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: isImp ? `${S.error}cc` : S.onSurfaceVar }}>
                        {count === 1 ? "Vote" : "Votes"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Impostors */}
        <section className="mg-animate-in mg-delay-1 flex flex-col" style={{ gap: 8 }}>
          <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>
            {impostors.length === 1 ? "Impostor" : "Impostors"}
          </h3>
          {impostors.map(p => (
            <div
              key={p.id}
              className="flex items-center rounded-xl border mg-card-soft"
              style={{
                backgroundColor: S.errorContainer, borderColor: `${S.error}33`,
                padding: 16, gap: 16,
              }}
            >
              <div
                style={{
                  width: 48, height: 48, borderRadius: "50%",
                  backgroundColor: S.error, color: S.onError,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>
                  person
                </span>
              </div>
              <div className="flex-grow">
                <p style={{ fontSize: 20, fontWeight: 600, color: S.onErrorContainer }}>{p.name}</p>
                <p style={{ fontSize: 13, color: `${S.error}cc` }}>
                  {impostorCaught ? "Caught!" : "Survived!"}
                </p>
              </div>
              <span className="material-symbols-outlined" style={{ fontSize: 28, color: S.error, fontVariationSettings: "'FILL' 1" }}>
                {impostorCaught ? "close" : "check"}
              </span>
            </div>
          ))}
        </section>

        {/* Scoreboard */}
        <section className="mg-animate-in mg-delay-2">
          <div
            className="rounded-xl border overflow-hidden mg-card-soft"
            style={{ backgroundColor: S.surfaceContainer, borderColor: S.outlineVar }}
          >
            <button
              onClick={() => { playSound("pop"); vibrate(30); setScoreboardOpen(o => !o); }}
              className="w-full flex justify-between items-center transition-colors"
              style={{
                padding: 16, fontSize: 20, fontWeight: 600, color: S.onBg,
                backgroundColor: scoreboardOpen ? S.surfaceContainerLow : S.surfaceContainer,
                border: "none", cursor: "pointer",
              }}
            >
              Scoreboard
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 24, transition: "transform 0.2s",
                  transform: scoreboardOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                expand_more
              </span>
            </button>

            {scoreboardOpen && (
              <div
                className="flex flex-col border-t"
                style={{ padding: 16, paddingTop: 8, gap: 8, borderColor: `${S.outlineVar}30` }}
              >
                {sortedScores.map((entry, rank) => (
                  <div
                    key={entry.player.id}
                    className="flex items-center rounded-lg border relative overflow-hidden"
                    style={{
                      padding: "8px 16px", gap: 16,
                      backgroundColor: S.surface,
                      borderColor: `${S.outlineVar}50`,
                      opacity: entry.roundPts === 0 ? 0.7 : 1,
                    }}
                  >
                    {rank === 0 && (
                      <div style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", backgroundColor: "#FFD700" }} />
                    )}
                    <div style={{ width: 32, display: "flex", justifyContent: "center" }}>
                      {rank === 0 ? (
                        <span className="material-symbols-outlined" style={{ color: "#FFD700", fontVariationSettings: "'FILL' 1" }}>
                          emoji_events
                        </span>
                      ) : (
                        <span style={{ fontSize: 20, fontWeight: 600, color: S.onSurfaceVar }}>
                          {rank + 1}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 17, color: S.onBg, flexGrow: 1, fontWeight: rank === 0 ? 600 : 400 }}>
                      {entry.player.name}
                    </p>
                    <div className="flex items-center" style={{ gap: 8 }}>
                      <span
                        style={{
                          fontSize: 11, fontWeight: 600,
                          padding: "2px 6px", borderRadius: 4,
                          backgroundColor: entry.roundPts > 0 ? "#E8F5E9" : S.surfaceContainerHigh,
                          color: entry.roundPts > 0 ? "#2E7D32" : S.onSurfaceVar,
                        }}
                      >
                        +{entry.roundPts}
                      </span>
                      <span style={{ fontSize: 20, fontWeight: 600, color: S.onBg, width: 32, textAlign: "right" }}>
                        {entry.total}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Show all roles */}
        <section className="mg-animate-in mg-delay-3">
          <div
            className="rounded-xl border overflow-hidden mg-card-soft"
            style={{ backgroundColor: S.surface, borderColor: S.outlineVar }}
          >
            <button
              onClick={() => setRolesOpen(o => !o)}
              className="w-full flex justify-between items-center transition-colors"
              style={{
                padding: 16, fontSize: 20, fontWeight: 600, color: S.onBg,
                backgroundColor: rolesOpen ? S.surfaceContainerLow : S.surface,
                border: "none", cursor: "pointer",
              }}
            >
              Show all roles
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 24, transition: "transform 0.2s",
                  transform: rolesOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                expand_more
              </span>
            </button>
            {rolesOpen && (
              <div
                className="flex flex-col border-t"
                style={{ padding: 16, paddingTop: 8, gap: 8, borderColor: `${S.outlineVar}50` }}
              >
                {[...impostors, ...others].map(p => {
                  const isImp = p.role === "impostor";
                  return (
                    <div
                      key={p.id}
                      className="flex items-center rounded-lg border"
                      style={{
                        padding: "8px 12px", gap: 12,
                        backgroundColor: S.surfaceContainerLow,
                        borderColor: `${S.outlineVar}80`,
                      }}
                    >
                      <div
                        style={{
                          width: 40, height: 40, borderRadius: "50%",
                          backgroundColor: S.surfaceContainerHigh,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 18, color: S.onSurfaceVar }}>
                          person
                        </span>
                      </div>
                      <p style={{ fontSize: 17, color: S.onBg, flexGrow: 1 }}>{p.name}</p>
                      <span
                        style={{
                          fontSize: 11, fontWeight: 600, letterSpacing: "0.03em",
                          padding: "2px 8px", borderRadius: 4,
                          backgroundColor: isImp ? S.errorContainer : S.surfaceContainer,
                          color: isImp ? S.onErrorContainer : S.onSurfaceVar,
                        }}
                      >
                        {isImp ? "IMPOSTOR" : "PLAYER"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Bottom fixed actions */}
      <div
        className="fixed bottom-0 left-0 right-0 mx-auto flex flex-col"
        style={{
          maxWidth: 480, padding: "16px 24px 32px",
          background: `linear-gradient(to top, ${S.bg} 70%, transparent)`,
          gap: 8, zIndex: 50,
        }}
      >
        <button
          onClick={handleNextRound}
          className="w-full mg-animate-in mg-delay-3 flex items-center justify-center transition-all active:translate-y-[1px]"
          style={{
            height: 52, backgroundColor: S.primary, color: S.onPrimary,
            borderRadius: 12, fontSize: 17, fontWeight: 600,
            border: "none", cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
          }}
        >
          NEXT ROUND
        </button>
        <button
          onClick={() => { playSound("pop"); vibrate(30); newGame(); }}
          className="w-full mg-animate-in mg-delay-4 flex items-center justify-center transition-all active:translate-y-[1px]"
          style={{
            height: 44, backgroundColor: S.surfaceContainerHigh, color: S.onBg,
            borderRadius: 12, fontSize: 17, fontWeight: 600,
            border: "none", cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          NEW GAME
        </button>
        <button
          onClick={() => { playSound("pop"); vibrate(30); setPhase("setup"); }}
          className="w-full mg-animate-in mg-delay-4 flex items-center justify-center transition-all active:translate-y-[1px]"
          style={{
            height: 44, backgroundColor: "transparent", color: S.onSurfaceVar,
            borderRadius: 12, fontSize: 17, fontWeight: 400,
            border: "none", cursor: "pointer",
          }}
        >
          CHANGE SETUP
        </button>
      </div>
    </div>
  );
}
