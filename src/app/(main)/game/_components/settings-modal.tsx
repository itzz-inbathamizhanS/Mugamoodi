"use client";

import LanguageSelector from "./language-selector";
import { setUserLocale } from "@/src/lib/locale";
import { useGameStore } from "@/src/stores/game-store";
import { Difficulty } from "@/src/types/game";
import { useTranslations } from "next-intl";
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
};

export default function SettingsModal() {
  const { gameState, setDifficulty } = useGameStore();
  const t = useTranslations("SetupPhase");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: "absolute",
          top: 24,
          right: 8,
          zIndex: 10,
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "none",
          backgroundColor: "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: S.onBg,
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
          settings
        </span>
      </button>

      {/* Modal overlay */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,0.4)",
            padding: 20,
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              backgroundColor: S.surfaceLowest,
              borderRadius: 16,
              border: `1px solid ${S.outlineVar}`,
              boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px",
                borderBottom: `1px solid ${S.outlineVar}`,
              }}
            >
              <h2 style={{ fontSize: 20, fontWeight: 600, color: S.onBg }}>
                {t("settings")}
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  border: "none",
                  backgroundColor: S.surfaceContainer,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: S.onSurfaceVar,
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18 }}
                >
                  close
                </span>
              </button>
            </div>

            {/* Content */}
            <div
              style={{
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {/* Language */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <label
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: S.onBg,
                  }}
                >
                  🌐 {t("language")}
                </label>
                <LanguageSelector
                  onLanguageChange={locale => setUserLocale(locale)}
                />
              </div>

              {/* Difficulty */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <label
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: S.onBg,
                  }}
                >
                  {t("difficulty")}
                </label>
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
                          padding: "10px 0",
                          borderRadius: 6,
                          fontSize: 14,
                          fontWeight: active ? 700 : 400,
                          color: active ? S.onBg : S.onSurfaceVar,
                          backgroundColor: active ? S.bg : "transparent",
                          border: active
                            ? `1px solid ${S.outlineVar}`
                            : "1px solid transparent",
                          cursor: "pointer",
                          boxShadow: active
                            ? "0 1px 2px rgba(0,0,0,0.06)"
                            : "none",
                          transition: "all 0.15s",
                        }}
                      >
                        {t(d)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
