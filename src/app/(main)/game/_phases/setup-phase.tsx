"use client";

import LanguageSelector from "../_components/language-selector";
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
  surface: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
  surfaceContainerHighest: "#e7e2d8",
  surfaceLowest: "#ffffff",
  onBg: "#1d1c16",
  onSurface: "#1d1c16",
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

// Shared input style
const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 44,
  backgroundColor: S.surface,
  border: `1px solid ${S.outlineVar}`,
  borderRadius: 4,
  padding: "0 16px 0 44px",
  fontSize: 15,
  color: S.onSurface,
  fontFamily: "Inter, sans-serif",
  outline: "none",
};

const catIcons: Record<string, string> = {
  animals: "pets",
  food: "restaurant",
  objects: "inventory_2",
  movies: "movie",
  places: "public",
  professions: "work",
};

export default function SetupPhase() {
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

  const [isStarting, setIsStarting] = useState(false);
  const t = useTranslations("SetupPhase");
  const tError = useTranslations("Error");
  const router = useRouter();
  const locale = useLocale() as Locale;

  const allCategories = [
    "animals", "food", "objects", "movies", "places", "professions",
    ...customCategories,
  ];

  const categoryLabels: Record<string, string> = {
    animals: t("animals"),
    food: t("food"),
    objects: t("objects"),
    movies: t("movies"),
    places: t("places"),
    professions: t("professions"),
  };

  const handleStartGame = async () => {
    try {
      if (isStarting || gameState.gameStarted) return;
      setIsStarting(true);
      await startGame(t, locale);
    } catch (error) {
      console.error(error);
      toast.error(tError("somethingWentWrong"));
    } finally {
      setIsStarting(false);
    }
  };

  const handleAddCustomCategory = () => {
    if (gameState.customCategory?.trim()) {
      addCustomCategory(gameState.customCategory.trim());
    }
  };

  const maxImpostors = Math.max(1, Math.floor(gameState.totalPlayers / 3));

  return (
    <div
      style={{
        backgroundColor: "#1b1c19",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Mobile container */}
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          backgroundColor: S.bg,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px rgba(0,0,0,0.25)",
          position: "relative",
        }}
      >
        {/* Header */}
        <header
          className="sticky top-0 z-40 flex items-center px-6 shrink-0"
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
            <span className="material-symbols-outlined" style={{ fontSize: 24 }}>arrow_back</span>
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
            padding: "32px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 32,
            paddingBottom: 128,
            scrollbarWidth: "none",
          }}
        >
          {/* ── Players section ───────────────────────────────────────────── */}
          <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ fontSize: 24, fontWeight: 600, color: S.onBg }}>{t("players")}</h2>
              {/* Stepper */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button
                  onClick={() => gameState.totalPlayers > 3 && setPlayerCount(gameState.totalPlayers - 1, t)}
                  style={{
                    width: 44, height: 44,
                    backgroundColor: S.surface,
                    border: `1px solid ${S.outlineVar}`,
                    borderRadius: 4,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: gameState.totalPlayers <= 3 ? "not-allowed" : "pointer",
                    opacity: gameState.totalPlayers <= 3 ? 0.4 : 1,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20, color: S.onSurface }}>remove</span>
                </button>
                <span style={{ fontSize: 30, fontWeight: 700, color: S.onBg, minWidth: 32, textAlign: "center" }}>
                  {gameState.totalPlayers}
                </span>
                <button
                  onClick={() => gameState.totalPlayers < 10 && setPlayerCount(gameState.totalPlayers + 1, t)}
                  style={{
                    width: 44, height: 44,
                    backgroundColor: S.surface,
                    border: `1px solid ${S.outlineVar}`,
                    borderRadius: 4,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: gameState.totalPlayers >= 10 ? "not-allowed" : "pointer",
                    opacity: gameState.totalPlayers >= 10 ? 0.4 : 1,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20, color: S.onSurface }}>add</span>
                </button>
              </div>
            </div>

            {/* Player name inputs */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Array.from({ length: gameState.totalPlayers }, (_, i) => (
                <div key={`player-${gameState.totalPlayers}-${i}`} style={{ position: "relative" }}>
                  <span
                    className="material-symbols-outlined"
                    style={{
                      position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
                      fontSize: 20, color: playerNames[i] ? S.onSurfaceVar : S.outline,
                      pointerEvents: "none",
                    }}
                  >
                    person
                  </span>
                  <input
                    type="text"
                    placeholder={`Player ${i + 1}`}
                    value={playerNames[i] || ""}
                    onChange={(e) => setPlayerName(i, e.target.value)}
                    onFocus={(e) => e.target.select()}
                    style={{
                      ...inputStyle,
                      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                    }}
                    onFocusCapture={(e) => {
                      e.currentTarget.style.borderColor = S.primary;
                      e.currentTarget.style.borderWidth = "2px";
                    }}
                    onBlurCapture={(e) => {
                      e.currentTarget.style.borderColor = S.outlineVar;
                      e.currentTarget.style.borderWidth = "1px";
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: S.outlineVar }} />

          {/* ── Impostors section ─────────────────────────────────────────── */}
          <section style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 600, color: S.onBg, display: "flex", alignItems: "center", gap: 8 }}>
                Impostors
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 20, color: S.error, fontVariationSettings: "'FILL' 1" }}
                >
                  visibility_off
                </span>
              </h2>
              <p style={{ fontSize: 13, color: S.onSurfaceVar, marginTop: 2 }}>
                Players who don&apos;t know the word.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                onClick={() => gameState.impostorCount > 1 && setImpostorCount(gameState.impostorCount - 1)}
                style={{
                  width: 44, height: 44,
                  backgroundColor: S.surface,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: gameState.impostorCount <= 1 ? "not-allowed" : "pointer",
                  opacity: gameState.impostorCount <= 1 ? 0.4 : 1,
                  boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>remove</span>
              </button>
              <span style={{ fontSize: 30, fontWeight: 700, color: S.error, minWidth: 32, textAlign: "center" }}>
                {gameState.impostorCount}
              </span>
              <button
                onClick={() => gameState.impostorCount < maxImpostors && setImpostorCount(gameState.impostorCount + 1)}
                style={{
                  width: 44, height: 44,
                  backgroundColor: S.surface,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: gameState.impostorCount >= maxImpostors ? "not-allowed" : "pointer",
                  opacity: gameState.impostorCount >= maxImpostors ? 0.4 : 1,
                  boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>add</span>
              </button>
            </div>
          </section>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: S.outlineVar }} />

          {/* ── Difficulty ────────────────────────────────────────────────── */}
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>{t("difficulty")}</h3>
            <div
              style={{
                display: "flex",
                padding: 4,
                backgroundColor: S.surfaceContainer,
                borderRadius: 8,
                border: `1px solid ${S.outlineVar}`,
              }}
            >
              {(["easy", "medium", "hard"] as Difficulty[]).map((d) => {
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
                      border: active ? `1px solid ${S.outlineVar}` : "1px solid transparent",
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

          {/* ── Language ─────────────────────────────────────────────────── */}
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>🌐 {t("language")}</h3>
            <LanguageSelector onLanguageChange={setUserLocale} />
          </section>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: S.outlineVar }} />

          {/* ── Categories ───────────────────────────────────────────────── */}
          <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>{t("categories")}</h3>
              <span style={{ fontSize: 13, color: S.onSurfaceVar }}>
                {gameState.selectedCategories.length} Selected
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {allCategories.map((cat) => {
                const selected = gameState.selectedCategories.includes(cat);
                const isCustom = customCategories.includes(cat);
                const label = categoryLabels[cat] || cat;
                const icon = catIcons[cat] || "label";
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: 12,
                      borderRadius: 8,
                      border: selected ? `2px solid ${S.primary}` : `1px solid ${S.outlineVar}`,
                      backgroundColor: selected ? S.primaryContainer : S.surface,
                      color: selected ? S.onPrimaryContainer : S.onSurface,
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 0.15s",
                      boxShadow: selected ? "none" : "0 1px 2px rgba(0,0,0,0.06)",
                      position: "relative",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
                      {label}
                    </span>
                    {selected && (
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}
                      >
                        check_circle
                      </span>
                    )}
                    {isCustom && !selected && (
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 16, color: S.error, cursor: "pointer" }}
                        onClick={(e) => { e.stopPropagation(); removeCustomCategory(cat); }}
                      >
                        close
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom category input */}
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder={t("customCategoryPlaceholder")}
                value={gameState.customCategory || ""}
                onChange={(e) => setCustomCategory(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCustomCategory()}
                style={{
                  flex: 1,
                  height: 44,
                  backgroundColor: S.surface,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  padding: "0 14px",
                  fontSize: 15,
                  color: S.onSurface,
                  fontFamily: "Inter, sans-serif",
                  outline: "none",
                }}
              />
              <button
                onClick={handleAddCustomCategory}
                style={{
                  width: 44, height: 44,
                  backgroundColor: S.surface,
                  border: `1px solid ${S.outlineVar}`,
                  borderRadius: 4,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20, color: S.onSurface }}>add</span>
              </button>
            </div>

            {gameState.selectedCategories.length === 0 && (
              <div
                style={{
                  backgroundColor: S.errorContainer,
                  border: `1px solid ${S.error}40`,
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <p style={{ fontSize: 13, color: S.onErrorContainer }}>{t("selectCategory")}</p>
              </div>
            )}
          </section>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: S.outlineVar }} />

          {/* ── Hints toggle ─────────────────────────────────────────────── */}
          <section
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: S.surface,
              padding: 16,
              borderRadius: 8,
              border: `1px solid ${S.outlineVar}`,
              boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
            }}
          >
            <div>
              <p style={{ fontSize: 17, fontWeight: 500, color: S.onBg }}>{t("showHints")}</p>
              <p style={{ fontSize: 11, letterSpacing: "0.05em", color: S.onSurfaceVar, marginTop: 2 }}>
                Makes it easier to blend in.
              </p>
            </div>
            {/* Toggle switch */}
            <label style={{ position: "relative", display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={gameState.showHintsToImpostors}
                onChange={toggleHints}
                style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
              />
              <div
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: gameState.showHintsToImpostors ? S.primary : S.surfaceContainerHighest,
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
          </section>
        </main>

        {/* Sticky START GAME button */}
        <div
          className="fixed bottom-0"
          style={{
            left: "50%",
            transform: "translateX(-50%)",
            width: "100%",
            maxWidth: 480,
            padding: "16px 24px 24px",
            background: `linear-gradient(to top, ${S.bg} 70%, transparent)`,
            zIndex: 50,
          }}
        >
          <button
            onClick={handleStartGame}
            disabled={isStarting || gameState.selectedCategories.length === 0}
            style={{
              width: "100%",
              height: 52,
              backgroundColor: (isStarting || gameState.selectedCategories.length === 0)
                ? S.surfaceContainerHighest
                : S.primary,
              color: (isStarting || gameState.selectedCategories.length === 0)
                ? S.onSurfaceVar
                : S.onPrimary,
              borderRadius: 8,
              fontSize: 20,
              fontWeight: 600,
              border: "none",
              cursor: (isStarting || gameState.selectedCategories.length === 0)
                ? "not-allowed"
                : "pointer",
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
              <span className="material-symbols-outlined" style={{ fontSize: 22 }}>arrow_forward</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
