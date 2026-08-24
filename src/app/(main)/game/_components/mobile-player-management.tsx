"use client";

import { GameState, TranslationFunction } from "@/src/types/game";
import { useState, useEffect } from "react";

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
  error: "#ba1a1a",
};

interface MobilePlayerManagementProps {
  onBack: () => void;
  gameState: GameState;
  playerNames: string[];
  setPlayerCount: (count: number, t: TranslationFunction) => void;
  setPlayerName: (index: number, name: string) => void;
  t: TranslationFunction;
}

export default function MobilePlayerManagement({
  onBack,
  gameState,
  playerNames,
  setPlayerCount,
  setPlayerName,
  t,
}: MobilePlayerManagementProps) {
  const [localPlayers, setLocalPlayers] = useState<string[]>(() => {
    const players = [];
    for (let i = 0; i < gameState.totalPlayers; i++) {
      players.push(playerNames[i] || `${t("player")} ${i + 1}`);
    }
    return players;
  });
  const [newPlayerName, setNewPlayerName] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [showAddInput, setShowAddInput] = useState(false);

  // Auto-save changes
  useEffect(() => {
    setPlayerCount(localPlayers.length, t);
    localPlayers.forEach((name, index) => {
      setPlayerName(index, name);
    });
  }, [localPlayers, setPlayerCount, setPlayerName, t]);

  const addPlayer = () => {
    if (newPlayerName.trim() && localPlayers.length < 10) {
      setLocalPlayers([...localPlayers, newPlayerName.trim()]);
      setNewPlayerName("");
      setShowAddInput(false);
    }
  };

  const removePlayer = (index: number) => {
    if (index < 3) return;
    setLocalPlayers(localPlayers.filter((_, i) => i !== index));
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditingName(localPlayers[index]);
  };

  const saveEdit = () => {
    if (editingName.trim() && editingIndex !== null) {
      const updatedPlayers = [...localPlayers];
      updatedPlayers[editingIndex] = editingName.trim();
      setLocalPlayers(updatedPlayers);
    }
    setEditingIndex(null);
    setEditingName("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingName("");
  };

  const inputStyle: React.CSSProperties = {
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
          {t("players")}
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
          paddingBottom: 100,
          scrollbarWidth: "none",
        }}
      >
        {/* Player count badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            backgroundColor: S.surfaceContainer,
            borderRadius: 12,
            border: `1px solid ${S.outlineVar}`,
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 22, color: S.primary }}
          >
            group
          </span>
          <p style={{ fontSize: 17, fontWeight: 600, color: S.onBg }}>
            {localPlayers.length} {t("players")}
          </p>
        </div>

        {/* Player list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {localPlayers.map((player, index) => (
            <div
              key={index}
              style={{
                backgroundColor: S.surfaceLowest,
                border: `1px solid ${S.outlineVar}`,
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
              }}
            >
              {editingIndex === index ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: 12,
                  }}
                >
                  <input
                    value={editingName}
                    onChange={e => setEditingName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") saveEdit();
                      if (e.key === "Escape") cancelEdit();
                    }}
                    onBlur={saveEdit}
                    style={inputStyle}
                    autoFocus
                  />
                  <button
                    onMouseDown={e => e.preventDefault()}
                    onClick={saveEdit}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: "none",
                      backgroundColor: "#E8F5E9",
                      color: "#2E7D32",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 18 }}
                    >
                      check
                    </span>
                  </button>
                  <button
                    onMouseDown={e => e.preventDefault()}
                    onClick={cancelEdit}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: "none",
                      backgroundColor: S.surfaceContainer,
                      color: S.onSurfaceVar,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      flexShrink: 0,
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
              ) : (
                <div
                  onClick={() => startEditing(index)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: S.primary,
                      }}
                    />
                    <span
                      style={{ fontSize: 17, fontWeight: 500, color: S.onBg }}
                    >
                      {player}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 4 }}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 18, color: S.outline }}
                    >
                      edit
                    </span>
                    {index >= 3 && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          removePlayer(index);
                        }}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: "none",
                          backgroundColor: "transparent",
                          color: S.error,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={{ fontSize: 18 }}
                        >
                          close
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add player */}
        {showAddInput ? (
          <div
            style={{
              backgroundColor: S.surfaceLowest,
              border: `1px solid ${S.outlineVar}`,
              borderRadius: 12,
              padding: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            }}
          >
            <input
              placeholder={t("player")}
              value={newPlayerName}
              onChange={e => setNewPlayerName(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") addPlayer();
                if (e.key === "Escape") {
                  setShowAddInput(false);
                  setNewPlayerName("");
                }
              }}
              style={inputStyle}
              autoFocus
            />
            <button
              onClick={addPlayer}
              disabled={!newPlayerName.trim() || localPlayers.length >= 10}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: "none",
                backgroundColor: "#E8F5E9",
                color: "#2E7D32",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
                opacity:
                  !newPlayerName.trim() || localPlayers.length >= 10 ? 0.4 : 1,
              }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 18 }}
              >
                check
              </span>
            </button>
            <button
              onClick={() => {
                setShowAddInput(false);
                setNewPlayerName("");
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: "none",
                backgroundColor: S.surfaceContainer,
                color: S.onSurfaceVar,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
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
        ) : (
          <button
            onClick={() => setShowAddInput(true)}
            disabled={localPlayers.length >= 10}
            style={{
              width: "100%",
              height: 52,
              backgroundColor: S.primary,
              color: S.onPrimary,
              borderRadius: 8,
              fontSize: 17,
              fontWeight: 600,
              border: "none",
              cursor: localPlayers.length >= 10 ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: localPlayers.length >= 10 ? 0.4 : 1,
              boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 20 }}
            >
              add
            </span>
            {t("addPlayer") || "Add Player"}
          </button>
        )}
      </main>
    </div>
  );
}
