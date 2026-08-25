import { Locale } from "../config/language";
import { getRandomWordWithHints } from "@/src/lib/word-service";
import type {
  Difficulty,
  GameState,
  Player,
  TranslationFunction,
} from "@/src/types/game";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GameStore {
  gameState: GameState;
  playerNames: string[];
  customCategories: string[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;

  setPlayerCount: (count: number, t: TranslationFunction) => void;
  setPlayerName: (index: number, name: string) => void;
  setImpostorCount: (count: number) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  toggleCategory: (category: string) => void;
  addCustomCategory: (category: string) => void;
  setCustomCategory: (category: string) => void;
  removeCustomCategory: (category: string) => void;
  toggleHints: () => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  setTimerDuration: (duration: number) => void;

  startGame: (t: TranslationFunction, language: Locale) => Promise<void>;
  nextRevealPlayer: () => void;
  startDiscussion: () => void;
  startVoting: () => void;
  castVote: (voterId: number, suspectId: number) => void;
  nextVoter: () => void;
  endGame: () => void;
  newGame: () => void;
  nextRound: (t: TranslationFunction, language: Locale) => Promise<void>;
  setPhase: (phase: GameState["phase"]) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      gameState: {
        phase: "setup",
        players: [],
        totalPlayers: 3,
        impostorCount: 1,
        currentWord: "",
        currentHints: [],
        currentCategory: "",
        selectedCategories: ["animals", "food", "movies"],
        customCategory: "",
        difficulty: "medium",
        showHintsToImpostors: true,
        currentRevealIndex: 0,
        gameStarted: false,
        votes: {},
        currentVoterIndex: 0,
        scores: {},
        roundScores: {},
        round: 1,
        timerDuration: 0,
        soundEnabled: true,
        hapticsEnabled: true,
      },

      playerNames: [],
      customCategories: [],
      _hasHydrated: false,
      setHasHydrated: state => set({ _hasHydrated: state }),
      setPlayerCount: (count, t) => {
        set(state => {
          const newPlayerNames = Array.from(
            { length: count },
            (_, i) => state.playerNames[i] || `${t("player")} ${i + 1}`,
          );

          return {
            gameState: {
              ...state.gameState,
              totalPlayers: count,
              impostorCount: Math.min(
                state.gameState.impostorCount,
                Math.floor(count / 3),
              ),
            },
            playerNames: newPlayerNames,
          };
        });
      },

      setPlayerName: (index, name) => {
        set(state => {
          const updatedNames = [...state.playerNames];
          updatedNames[index] = name;
          return { playerNames: updatedNames };
        });
      },

      setImpostorCount: count => {
        set(state => ({
          gameState: { ...state.gameState, impostorCount: count },
        }));
      },

      setDifficulty: difficulty => {
        set(state => ({
          gameState: { ...state.gameState, difficulty },
        }));
      },

      toggleCategory: category => {
        set(state => {
          const selected = state.gameState.selectedCategories;
          const newSelected = selected.includes(category)
            ? selected.filter(c => c !== category)
            : [...selected, category];

          return {
            gameState: { ...state.gameState, selectedCategories: newSelected },
          };
        });
      },

      addCustomCategory: category => {
        if (!category.trim()) return;

        set(state => {
          const newCustomCategories = [...state.customCategories];
          if (!newCustomCategories.includes(category)) {
            newCustomCategories.push(category);
          }

          return {
            customCategories: newCustomCategories,
            gameState: {
              ...state.gameState,
              selectedCategories: [
                ...state.gameState.selectedCategories,
                category,
              ],
              customCategory: "",
            },
          };
        });
      },

      removeCustomCategory: category => {
        set(state => {
          const newCustomCategories = state.customCategories.filter(
            c => c !== category,
          );
          const newSelectedCategories =
            state.gameState.selectedCategories.filter(c => c !== category);

          return {
            customCategories: newCustomCategories,
            gameState: {
              ...state.gameState,
              selectedCategories: newSelectedCategories,
            },
          };
        });
      },

      setCustomCategory: category => {
        set(state => ({
          gameState: { ...state.gameState, customCategory: category },
        }));
      },

      toggleHints: () =>
        set(state => ({
          gameState: {
            ...state.gameState,
            showHintsToImpostors: !state.gameState.showHintsToImpostors,
          },
        })),

      toggleSound: () =>
        set(state => ({
          gameState: {
            ...state.gameState,
            soundEnabled: !state.gameState.soundEnabled,
          },
        })),

      toggleHaptics: () =>
        set(state => ({
          gameState: {
            ...state.gameState,
            hapticsEnabled: !state.gameState.hapticsEnabled,
          },
        })),

      setTimerDuration: duration => {
        set(state => ({
          gameState: { ...state.gameState, timerDuration: duration },
        }));
      },

      setPhase: phase => {
        set(state => ({
          gameState: { ...state.gameState, phase },
        }));
      },

      startGame: async (t: TranslationFunction, language: Locale) => {
        const { gameState, playerNames } = get();

        if (gameState.selectedCategories.length === 0) {
          console.error("No categories selected");
          return;
        }

        const players: Player[] = Array.from(
          { length: gameState.totalPlayers },
          (_, i) => ({
            id: i + 1,
            name: playerNames[i] || `${t("player")} ${i + 1}`,
            role: "player",
          }),
        );

        const shuffledIndexes = Array.from(
          { length: gameState.totalPlayers },
          (_, i) => i,
        ).sort(() => Math.random() - 0.5);

        for (let i = 0; i < gameState.impostorCount; i++) {
          players[shuffledIndexes[i]].role = "impostor";
        }

        const randomCategory =
          gameState.selectedCategories[
            Math.floor(Math.random() * gameState.selectedCategories.length)
          ];
        const wordWithHints = await getRandomWordWithHints(
          randomCategory,
          language,
          gameState.difficulty,
        );

        console.log(
          `Starting game with category: ${randomCategory}, word: ${
            wordWithHints.word
          }, hints: ${wordWithHints.hints.join(", ")}`,
        );
        set(state => ({
          gameState: {
            ...state.gameState,
            phase: "wordreveal",
            gameStarted: true,
            players,
            currentWord: wordWithHints.word,
            currentHints: wordWithHints.hints,
            currentCategory: randomCategory,
            currentRevealIndex: 0,
          },
        }));
      },

      nextRevealPlayer: () => {
        set(state => {
          const nextIndex = state.gameState.currentRevealIndex + 1;
          return {
            gameState: {
              ...state.gameState,
              currentRevealIndex: nextIndex,
            },
          };
        });
      },

      startDiscussion: () => {
        set(state => ({
          gameState: { ...state.gameState, phase: "discussion" },
        }));
      },

      startVoting: () => {
        set(state => ({
          gameState: {
            ...state.gameState,
            phase: "voting",
            votes: {},
            currentVoterIndex: 0,
          },
        }));
      },

      castVote: (voterId: number, suspectId: number) => {
        set(state => ({
          gameState: {
            ...state.gameState,
            votes: {
              ...state.gameState.votes,
              [voterId]: suspectId,
            },
          },
        }));
      },

      nextVoter: () => {
        set(state => {
          const nextIndex = state.gameState.currentVoterIndex + 1;
          const allVoted = nextIndex >= state.gameState.players.length;

          if (allVoted) {
            // Calculate scores
            const votes = state.gameState.votes;
            const players = state.gameState.players;
            const impostorIds = new Set(
              players.filter(p => p.role === "impostor").map(p => p.id),
            );

            // Count votes per player
            const voteCounts: Record<number, number> = {};
            Object.values(votes).forEach(suspectId => {
              voteCounts[suspectId] = (voteCounts[suspectId] || 0) + 1;
            });

            // Find the player with the most votes
            let maxVotes = 0;
            let mostVotedId = -1;
            Object.entries(voteCounts).forEach(([id, count]) => {
              if (count > maxVotes) {
                maxVotes = count;
                mostVotedId = Number(id);
              }
            });

            const impostorCaught = impostorIds.has(mostVotedId);

            // Calculate round scores
            const roundScores: Record<number, number> = {};
            players.forEach(p => {
              roundScores[p.id] = 0;
            });

            if (impostorCaught) {
              // +1 for each player who voted for the impostor
              Object.entries(votes).forEach(([voterId, suspectId]) => {
                if (impostorIds.has(suspectId)) {
                  roundScores[Number(voterId)] = (roundScores[Number(voterId)] || 0) + 1;
                }
              });
            } else {
              // +2 for each impostor who survived
              impostorIds.forEach(id => {
                roundScores[id] = (roundScores[id] || 0) + 2;
              });
            }

            // Accumulate into total scores
            const newScores = { ...state.gameState.scores };
            Object.entries(roundScores).forEach(([id, pts]) => {
              newScores[Number(id)] = (newScores[Number(id)] || 0) + pts;
            });

            return {
              gameState: {
                ...state.gameState,
                currentVoterIndex: nextIndex,
                phase: "results",
                scores: newScores,
                roundScores,
              },
            };
          }

          return {
            gameState: {
              ...state.gameState,
              currentVoterIndex: nextIndex,
            },
          };
        });
      },

      endGame: () => {
        set(state => ({
          gameState: { ...state.gameState, phase: "results" },
        }));
      },

      newGame: () => {
        set(state => ({
          gameState: {
            ...state.gameState,
            phase: "setup",
            gameStarted: false,
            currentRevealIndex: 0,
            players: [],
            currentWord: "",
            currentHints: [],
            currentCategory: "",
            votes: {},
            currentVoterIndex: 0,
            scores: {},
            roundScores: {},
            round: 1,
            timerDuration: state.gameState.timerDuration,
            soundEnabled: state.gameState.soundEnabled,
            hapticsEnabled: state.gameState.hapticsEnabled,
          },
        }));
      },

      nextRound: async (t, language) => {
        const store = get();
        // Keep players, scores, round increments — reset word/roles/votes
        set(state => ({
          gameState: {
            ...state.gameState,
            phase: "setup",
            gameStarted: false,
            currentRevealIndex: 0,
            players: [],
            currentWord: "",
            currentHints: [],
            currentCategory: "",
            votes: {},
            currentVoterIndex: 0,
            roundScores: {},
            round: state.gameState.round + 1,
            // Keep scores and player settings
          },
        }));
        // Auto-start the next round
        await store.startGame(t, language);
      },
    }),
    {
      name: "mugamoodi-storage",
      version: 1,
      migrate: (persistedState: unknown, version: number) => {
        const state = persistedState as Partial<GameStore>;
        if (version === 0) {
          return {
            ...state,
            gameState: {
              ...state.gameState,
              difficulty: "medium",
            },
          };
        }
        return state;
      },
      partialize: state => ({
        customCategories: state.customCategories,
        playerNames: state.playerNames,
        gameState: {
          totalPlayers: state.gameState.totalPlayers,
          impostorCount: state.gameState.impostorCount,
          difficulty: state.gameState.difficulty,
          selectedCategories: state.gameState.selectedCategories,
          showHintsToImpostors: state.gameState.showHintsToImpostors,
          scores: state.gameState.scores,
          round: state.gameState.round,
          timerDuration: state.gameState.timerDuration,
          soundEnabled: state.gameState.soundEnabled,
          hapticsEnabled: state.gameState.hapticsEnabled,
        },
      }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
