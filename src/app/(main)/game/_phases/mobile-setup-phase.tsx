"use client";

import LanguageSelector from "../_components/language-selector";
import MobileCategorySelection from "../_components/mobile-category-selection";
import MobilePlayerManagement from "../_components/mobile-player-management";
import { Locale } from "@/src/config/language";
import { setUserLocale } from "@/src/lib/locale";
import { useGameStore } from "@/src/stores/game-store";
import { Difficulty } from "@/src/types/game";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const S = {
  bg: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
  surfaceContainerHighest: "#e7e2d8",
  surfaceLowest: "#ffffff",
  onBg: "#1d1c16",
  onSurfaceVar: "#494740",
  outline: "#7a776f",
  outlineVar: "#cbc6bd",
  primary: "#000000",
  onPrimary: "#ffffff",
  primaryContainer: "#1d1b18",
  onPrimaryContainer: "#86837f",
  error: "#ba1a1a",
  errorContainer: "#ffdad6",
  onErrorContainer: "#93000a",
};

export default function MobileSetupPhase() {
  const {
    gameState,
    playerNames,
    customCategories,
    setPlayerCount,
    setPlayerName,
    setImpostorCount,
    toggleCategory,
    addCustomCategory,
    removeCustomCategory,
    setCustomCategory,
    toggleHints,
    startGame,
    setDifficulty,
  } = useGameStore();

  const [currentScreen, setCurrentScreen] = useState<
    "main" | "players" | "categories"
  >("main");
  const [isStarting, setIsStarting] = useState(false);
  const t = useTranslations("SetupPhase");
  const tError = useTranslations("Error");
  const router = useRouter();
  const locale = useLocale() as Locale;

  const handleStartGame = async () => {
    try {
      if (isStarting) return;
      if (gameState.gameStarted) return;
      setIsStarting(true);
      await startGame(t, locale);
    } catch (error) {
      console.error(error);
      toast.error(tError("somethingWentWrong"));
    } finally {
      setIsStarting(false);
    }
  };

  const canStartGame =
    gameState.selectedCategories.length > 0 && gameState.totalPlayers >= 3;

  const maxImpostors = Math.max(1, Math.floor(gameState.totalPlayers / 3));

  if (currentScreen === "players") {
    return (
      <MobilePlayerManagement
        onBack={() => setCurrentScreen("main")}
        gameState={gameState}
        playerNames={playerNames}
        setPlayerCount={setPlayerCount}
        setPlayerName={setPlayerName}
        t={t}
      />
    );
  }

  if (currentScreen === "categories") {
    return (
      <MobileCategorySelection
        onBack={() => setCurrentScreen("main")}
        gameState={gameState}
        customCategories={customCategories}
        toggleCategory={toggleCategory}
        addCustomCategory={addCustomCategory}
        removeCustomCategory={removeCustomCategory}
        setCustomCategory={setCustomCategory}
        t={t}
      />
    );
  }

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: S.bg,
        color: S.onBg,
        fontFamily: "Inter, sans-serif",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Disable overlay while game is starting */}
      {isStarting && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      )}

      {/* Header */}
      <header
        className="sticky top-0 z-40 flex shrink-0 items-center px-6"
        style={{
          height: 56,
          backgroundColor: `${S.bg}f0`,
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${S.outlineVar}`,
        }}
      >
        <button
          onClick={() => router.push("/")}
          style={{
            width: 40,
            height: 40,
            marginLeft: -8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            color: S.onBg,
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
            arrow_back
          </span>
        </button>
        <h1
          style={{
            flex: 1,
            textAlign: "center",
            fontSize: 20,
            fontWeight: 600,
            color: S.onBg,
            marginRight: 32,
          }}
        >
          {t("gameSetup")}
        </h1>
      </header>

      {/* Scrollable content */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          paddingBottom: 128,
          scrollbarWidth: "none",
        }}
      >
        {/* ── Players card ─────────────────────────────────────────── */}
        <button
          onClick={() => setCurrentScreen("players")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: 16,
            backgroundColor: S.surfaceLowest,
            border: `1px solid ${S.outlineVar}`,
            borderRadius: 12,
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
            width: "100%",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: S.surfaceContainer,
                border: `1px solid ${S.outlineVar}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 24, color: S.primary }}
              >
                group
              </span>
            </div>
            <div>
              <p style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
                {t("players")}
              </p>
              <p style={{ fontSize: 13, color: S.onSurfaceVar, marginTop: 2 }}>
                {gameState.totalPlayers} {t("ready")}
              </p>
            </div>
          </div>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 22, color: S.outline }}
          >
            chevron_right
          </span>
        </button>

        {/* ── Categories card ──────────────────────────────────────── */}
        <button
          onClick={() => setCurrentScreen("categories")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: 16,
            backgroundColor: S.surfaceLowest,
            border: `1px solid ${S.outlineVar}`,
            borderRadius: 12,
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
            width: "100%",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: S.surfaceContainer,
                border: `1px solid ${S.outlineVar}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 24, color: S.primary }}
              >
                category
              </span>
            </div>
            <div>
              <p style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
                {t("categories")}
              </p>
              <p style={{ fontSize: 13, color: S.onSurfaceVar, marginTop: 2 }}>
                {gameState.selectedCategories.length} {t("selected")}
              </p>
            </div>
          </div>
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 22, color: S.outline }}
          >
            chevron_right
          </span>
        </button>

        {/* ── Impostors section ─────────────────────────────────────── */}
        <div
          style={{
            backgroundColor: S.surfaceLowest,
            border: `1px solid ${S.outlineVar}`,
            borderRadius: 12,
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: S.surfaceContainer,
                  border: `1px solid ${S.outlineVar}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{
                    fontSize: 24,
                    color: S.error,
                    fontVariationSettings: "'FILL' 1",
                  }}
                >
                  visibility_off
                </span>
              </div>
              <div>
                <p style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
                  Impostors
                </p>
                <p
                  style={{
                    fontSize: 13,
                    color: S.onSurfaceVar,
                    marginTop: 2,
                  }}
                >
                  {gameState.impostorCount} of {gameState.totalPlayers}
                </p>
              </div>
            </div>
            {/* Stepper */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                onClick={() =>
                  gameState.impostorCount > 1 &&
                  setImpostorCount(gameState.impostorCount - 1)
                }
                style={{
                  width: 40,
                  height: 40,
                  backgroundColor: S.bg,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor:
                    gameState.impostorCount <= 1 ? "not-allowed" : "pointer",
                  opacity: gameState.impostorCount <= 1 ? 0.4 : 1,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18 }}
                >
                  remove
                </span>
              </button>
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: S.error,
                  minWidth: 28,
                  textAlign: "center",
                }}
              >
                {gameState.impostorCount}
              </span>
              <button
                onClick={() =>
                  gameState.impostorCount < maxImpostors &&
                  setImpostorCount(gameState.impostorCount + 1)
                }
                style={{
                  width: 40,
                  height: 40,
                  backgroundColor: S.bg,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor:
                    gameState.impostorCount >= maxImpostors
                      ? "not-allowed"
                      : "pointer",
                  opacity: gameState.impostorCount >= maxImpostors ? 0.4 : 1,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18 }}
                >
                  add
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Hints toggle ─────────────────────────────────────────── */}
        <div
          style={{
            backgroundColor: S.surfaceLowest,
            border: `1px solid ${S.outlineVar}`,
            borderRadius: 12,
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: gameState.showHintsToImpostors
                  ? "#E8F5E9"
                  : S.surfaceContainer,
                border: `1px solid ${
                  gameState.showHintsToImpostors ? "#C8E6C9" : S.outlineVar
                }`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 24,
                  color: gameState.showHintsToImpostors ? "#2E7D32" : S.outline,
                }}
              >
                lightbulb
              </span>
            </div>
            <div>
              <p style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
                {t("hints")}
              </p>
              <p style={{ fontSize: 13, color: S.onSurfaceVar, marginTop: 2 }}>
                {gameState.showHintsToImpostors ? t("enabled") : t("disabled")}
              </p>
            </div>
          </div>
          {/* Toggle switch */}
          <label
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={gameState.showHintsToImpostors}
              onChange={toggleHints}
              style={{
                position: "absolute",
                opacity: 0,
                width: 0,
                height: 0,
              }}
            />
            <div
              style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                backgroundColor: gameState.showHintsToImpostors
                  ? S.primary
                  : S.surfaceContainerHighest,
                position: "relative",
                transition: "background-color 0.2s",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 2,
                  left: gameState.showHintsToImpostors ? 22 : 2,
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                  border: `1px solid ${S.outlineVar}`,
                  transition: "left 0.2s",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
                }}
              />
            </div>
          </label>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: S.outlineVar }} />

        {/* ── Difficulty ────────────────────────────────────────────── */}
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
            {t("difficulty")}
          </h3>
          <div
            style={{
              display: "flex",
              padding: 4,
              backgroundColor: S.surfaceContainer,
              borderRadius: 8,
              border: `1px solid ${S.outlineVar}`,
            }}
          >
            {(["easy", "medium", "hard"] as Difficulty[]).map(d => {
              const active = gameState.difficulty === d;
              return (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: active ? 700 : 400,
                    color: active ? S.onBg : S.onSurfaceVar,
                    backgroundColor: active ? S.bg : "transparent",
                    border: active
                      ? `1px solid ${S.outlineVar}`
                      : "1px solid transparent",
                    cursor: "pointer",
                    boxShadow: active ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                    transition: "all 0.15s",
                  }}
                >
                  {t(d)}
                </button>
              );
            })}
          </div>
        </section>

        {/* ── Language ─────────────────────────────────────────────── */}
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
            🌐 {t("language")}
          </h3>
          <LanguageSelector onLanguageChange={setUserLocale} />
        </section>

        {/* Category warning */}
        {gameState.selectedCategories.length === 0 && (
          <div
            style={{
              backgroundColor: S.errorContainer,
              border: `1px solid ${S.error}40`,
              borderRadius: 8,
              padding: 12,
            }}
          >
            <p
              style={{
                fontSize: 13,
                color: S.onErrorContainer,
                textAlign: "center",
              }}
            >
              {t("selectCategory")}
            </p>
          </div>
        )}
      </main>

      {/* Sticky START GAME button */}
      <div
        className="fixed bottom-0"
        style={{
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 480,
          padding: "16px 20px 24px",
          background: `linear-gradient(to top, ${S.bg} 70%, transparent)`,
          zIndex: 50,
        }}
      >
        <button
          onClick={handleStartGame}
          disabled={!canStartGame || isStarting}
          style={{
            width: "100%",
            height: 52,
            backgroundColor:
              !canStartGame || isStarting
                ? S.surfaceContainerHighest
                : S.primary,
            color: !canStartGame || isStarting ? S.onSurfaceVar : S.onPrimary,
            borderRadius: 8,
            fontSize: 18,
            fontWeight: 600,
            border: "none",
            cursor: !canStartGame || isStarting ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            transition: "all 0.15s",
          }}
        >
          {isStarting ? t("generateWords") : t("startGame")}
          {!isStarting && (
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 20 }}
            >
              arrow_forward
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
