"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useTranslations } from "next-intl";
import { useState } from "react";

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

export function ResultsPhase() {
  const { gameState, newGame, setPhase } = useGameStore();
  const t = useTranslations("ResultsPhase");
  const [rolesOpen, setRolesOpen] = useState(false);

  const impostors = gameState.players.filter((p) => p.role === "impostor");
  const others = gameState.players.filter((p) => p.role !== "impostor");

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: S.bg, color: S.onBg, fontFamily: "Inter, sans-serif" }}
    >
      {/* Header */}
      <header className="w-full flex justify-center items-center px-6 pt-6 pb-4">
        <h1 style={{ fontSize: 24, fontWeight: 600, color: S.onBg }}>Results</h1>
      </header>

      {/* Scrollable main */}
      <main
        className="flex-grow flex flex-col px-6 mx-auto w-full"
        style={{ maxWidth: 480, gap: 24, paddingBottom: 140 }}
      >
        {/* Word Block */}
        <section
          className="mg-animate-in mg-card-soft flex flex-col items-center justify-center text-center rounded-xl border p-8"
          style={{ backgroundColor: S.surfaceContainer, borderColor: S.outlineVar }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: S.onSurfaceVar,
              marginBottom: 8,
            }}
          >
            {t("theWordWas")}
          </p>
          <h2
            style={{
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: "44px",
              color: S.primary,
              textTransform: "uppercase",
            }}
          >
            {gameState.currentWord}
          </h2>
        </section>

        {/* Impostors */}
        <section className="mg-animate-in mg-delay-1 flex flex-col" style={{ gap: 8 }}>
          <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>
            {impostors.length === 1 ? "Impostor" : "Impostors"}
          </h3>
          {impostors.map((p) => (
            <div
              key={p.id}
              className="flex items-center rounded-xl border mg-card-soft"
              style={{
                backgroundColor: S.errorContainer,
                borderColor: `${S.error}33`,
                padding: 16,
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: S.error,
                  color: S.onError,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}
                >
                  person
                </span>
              </div>
              <div className="flex-grow">
                <p style={{ fontSize: 20, fontWeight: 600, color: S.onErrorContainer }}>
                  {p.name}
                </p>
                <p style={{ fontSize: 13, color: `${S.error}cc` }}>Caught!</p>
              </div>
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 28, color: S.error, fontVariationSettings: "'FILL' 1" }}
              >
                close
              </span>
            </div>
          ))}
        </section>

        {/* Collapsible all roles */}
        <section className="mg-animate-in mg-delay-2">
          <div
            className="rounded-xl border overflow-hidden mg-card-soft"
            style={{ backgroundColor: S.surface, borderColor: S.outlineVar }}
          >
            <button
              onClick={() => setRolesOpen((o) => !o)}
              className="w-full flex justify-between items-center transition-colors"
              style={{
                padding: 16,
                fontSize: 20,
                fontWeight: 600,
                color: S.onBg,
                backgroundColor: rolesOpen ? S.surfaceContainerLow : S.surface,
                border: "none",
                cursor: "pointer",
              }}
            >
              Show all roles
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 24,
                  transition: "transform 0.2s",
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
                {[...impostors, ...others].map((p) => {
                  const isImp = p.role === "impostor";
                  return (
                    <div
                      key={p.id}
                      className="flex items-center rounded-lg border"
                      style={{
                        padding: "8px 12px",
                        backgroundColor: S.surfaceContainerLow,
                        borderColor: `${S.outlineVar}80`,
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: "50%",
                          backgroundColor: S.surfaceContainerHigh,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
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
                          fontSize: 11,
                          fontWeight: 600,
                          letterSpacing: "0.03em",
                          padding: "2px 8px",
                          borderRadius: 4,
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
          maxWidth: 480,
          padding: "16px 24px 32px",
          background: `linear-gradient(to top, ${S.bg} 70%, transparent)`,
          gap: 8,
          zIndex: 50,
        }}
      >
        <button
          onClick={newGame}
          className="w-full mg-animate-in mg-delay-3 flex items-center justify-center transition-all active:translate-y-[1px]"
          style={{
            height: 52,
            backgroundColor: S.primary,
            color: S.onPrimary,
            borderRadius: 12,
            fontSize: 17,
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
          }}
        >
          PLAY AGAIN
        </button>
        <button
          onClick={() => setPhase("setup")}
          className="w-full mg-animate-in mg-delay-4 flex items-center justify-center transition-all active:translate-y-[1px]"
          style={{
            height: 44,
            backgroundColor: S.surface,
            color: S.onBg,
            borderRadius: 12,
            fontSize: 17,
            fontWeight: 400,
            border: `1px solid ${S.outline}`,
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          NEW SETUP
        </button>
      </div>
    </div>
  );
}
