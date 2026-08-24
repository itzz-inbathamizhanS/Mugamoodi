"use client";

import { GameState, TranslationFunction } from "@/src/types/game";
import { useState } from "react";

const S = {
  bg: "#fef9ee",
  surfaceContainer: "#f3ede3",
  surfaceContainerHigh: "#ede8dd",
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

const catIcons: Record<string, string> = {
  animals: "pets",
  food: "restaurant",
  objects: "inventory_2",
  movies: "movie",
  places: "public",
  professions: "work",
};

interface MobileCategorySelectionProps {
  onBack: () => void;
  gameState: GameState;
  customCategories: string[];
  toggleCategory: (category: string) => void;
  addCustomCategory: (category: string) => void;
  removeCustomCategory: (category: string) => void;
  setCustomCategory: (category: string) => void;
  t: TranslationFunction;
}

const defaultCategories = [
  "animals",
  "food",
  "objects",
  "movies",
  "places",
  "professions",
];

export default function MobileCategorySelection({
  onBack,
  gameState,
  customCategories,
  toggleCategory,
  addCustomCategory,
  removeCustomCategory,
  setCustomCategory,
  t,
}: MobileCategorySelectionProps) {
  const [showAddCustom, setShowAddCustom] = useState(false);

  const allCategories = [...defaultCategories, ...customCategories];

  const handleAddCustomCategory = () => {
    if (gameState.customCategory?.trim()) {
      addCustomCategory(gameState.customCategory.trim());
      setShowAddCustom(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: S.bg,
        color: S.onBg,
        fontFamily: "Inter, sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex shrink-0 items-center px-5"
        style={{
          height: 56,
          backgroundColor: `${S.bg}f0`,
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${S.outlineVar}`,
        }}
      >
        <button
          onClick={onBack}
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
          {t("categories")}
        </h1>
      </header>

      {/* Content */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          paddingBottom: 140,
          scrollbarWidth: "none",
        }}
      >
        {/* Selected count */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h3 style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
            {t("categories")}
          </h3>
          <span style={{ fontSize: 13, color: S.onSurfaceVar }}>
            {gameState.selectedCategories.length} {t("selected")}
          </span>
        </div>

        {/* Category grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {allCategories.map(cat => {
            const selected = gameState.selectedCategories.includes(cat);
            const isCustom = customCategories.includes(cat);
            const icon = catIcons[cat] || "label";
            const label = defaultCategories.includes(cat) ? t(cat) : cat;

            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 14,
                  borderRadius: 12,
                  border: selected
                    ? `2px solid ${S.primary}`
                    : `1px solid ${S.outlineVar}`,
                  backgroundColor: selected
                    ? S.primaryContainer
                    : S.surfaceLowest,
                  color: selected ? S.onPrimaryContainer : S.onBg,
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  boxShadow: selected ? "none" : "0 1px 2px rgba(0,0,0,0.06)",
                  position: "relative",
                  textAlign: "left",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 18 }}
                  >
                    {icon}
                  </span>
                  {label}
                </span>
                {selected && (
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: 18,
                      fontVariationSettings: "'FILL' 1",
                    }}
                  >
                    check_circle
                  </span>
                )}
                {isCustom && !selected && (
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 16, color: S.error, cursor: "pointer" }}
                    onClick={e => {
                      e.stopPropagation();
                      removeCustomCategory(cat);
                    }}
                  >
                    close
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Add custom category */}
        {showAddCustom ? (
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <input
              placeholder={t("customCategoryPlaceholder")}
              value={gameState.customCategory || ""}
              onChange={e => setCustomCategory(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") handleAddCustomCategory();
                if (e.key === "Escape") setShowAddCustom(false);
              }}
              style={{
                flex: 1,
                height: 44,
                backgroundColor: S.bg,
                border: `1px solid ${S.outlineVar}`,
                borderRadius: 4,
                padding: "0 14px",
                fontSize: 15,
                color: S.onBg,
                fontFamily: "Inter, sans-serif",
                outline: "none",
              }}
              autoFocus
            />
            <button
              onClick={handleAddCustomCategory}
              style={{
                width: 44,
                height: 44,
                backgroundColor: S.bg,
                border: `1px solid ${S.outlineVar}`,
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 20, color: S.onBg }}
              >
                add
              </span>
            </button>
            <button
              onClick={() => setShowAddCustom(false)}
              style={{
                width: 44,
                height: 44,
                backgroundColor: S.surfaceContainer,
                border: `1px solid ${S.outlineVar}`,
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 20, color: S.onSurfaceVar }}
              >
                close
              </span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddCustom(true)}
            style={{
              width: "100%",
              height: 48,
              backgroundColor: S.bg,
              color: S.onBg,
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 500,
              border: `1px dashed ${S.outlineVar}`,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 20 }}
            >
              add
            </span>
            {t("addCustomCategory") || "Add Custom"}
          </button>
        )}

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

      {/* Sticky Done button */}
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
          onClick={onBack}
          disabled={gameState.selectedCategories.length === 0}
          style={{
            width: "100%",
            height: 52,
            backgroundColor:
              gameState.selectedCategories.length === 0
                ? S.surfaceContainerHigh
                : S.primary,
            color:
              gameState.selectedCategories.length === 0
                ? S.onSurfaceVar
                : S.onPrimary,
            borderRadius: 8,
            fontSize: 17,
            fontWeight: 600,
            border: "none",
            cursor:
              gameState.selectedCategories.length === 0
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
          {t("done") || "Done"} ({gameState.selectedCategories.length})
        </button>
      </div>
    </div>
  );
}
