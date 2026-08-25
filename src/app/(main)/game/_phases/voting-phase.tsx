"use client";

import { useGameStore } from "@/src/stores/game-store";
import { useSound, useHaptics } from "@/src/hooks/use-sound";
import { Check, EyeOff, User } from "lucide-react";
import { useState } from "react";
import { cn } from "@/src/lib/utils";

export default function VotingPhase() {
  const { gameState, castVote, nextVoter, endGame } = useGameStore();
  const playSound = useSound();
  const vibrate = useHaptics();
  const [selectedVoterId, setSelectedVoterId] = useState<number | null>(null);
  const [selectedSuspectId, setSelectedSuspectId] = useState<number | null>(
    null,
  );

  const players = gameState.players;
  const votedCount = Object.keys(gameState.votes).length;
  const totalPlayers = players.length;

  // View 1: Grid View
  if (selectedVoterId === null) {
    return (
      <div className="flex min-h-screen flex-col items-center bg-[#fef9ee] text-[#1d1c16]">
        <div className="relative flex min-h-screen w-full max-w-[480px] flex-col shadow-sm">
          <main className="flex-1 flex-col overflow-y-auto px-6 py-8 pb-32">
            <section className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#cbc6bd] bg-[#f9f3e9] px-3 py-1">
                <span className="mr-2 h-2 w-2 animate-pulse rounded-full bg-black"></span>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#494740]">
                  {votedCount} of {totalPlayers} players voted
                </span>
              </div>
              <h1 className="mb-2 font-display text-[38px] font-bold leading-tight tracking-tight text-[#1d1c16]">
                Time to Vote
              </h1>
              <p className="text-[17px] text-[#494740]">
                Tap your name to cast your vote
              </p>
            </section>

            <div className="grid grid-cols-2 gap-4">
              {players.map(player => {
                const hasVoted = gameState.votes[player.id] !== undefined;

                if (hasVoted) {
                  return (
                    <div
                      key={player.id}
                      className="relative flex select-none flex-col items-center justify-center rounded-xl border border-[#cbc6bd] bg-[#ede8dd] p-4 text-center opacity-60 grayscale"
                    >
                      <div className="mb-4 flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border-2 border-[#cbc6bd] bg-[#e7e2d8] text-[24px] font-semibold text-[#494740]">
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="mb-1 text-[20px] font-semibold text-[#1d1c16]">
                        {player.name}
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-[#494740]">
                        <Check className="h-3 w-3" /> Voted
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={player.id}
                    onClick={() => {
                      playSound("pop");
                      vibrate(20);
                      setSelectedVoterId(player.id);
                    }}
                    className="group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-[#cbc6bd] bg-[#fef9ee] p-4 text-center shadow-sm transition-all duration-200 ease-out hover:translate-y-[1px] hover:shadow-none focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    <div className="mb-4 flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border-2 border-transparent bg-[#e0e0dd] text-[24px] font-semibold text-[#626361] transition-colors group-hover:border-black">
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="mb-1 text-[20px] font-semibold text-[#1d1c16]">
                      {player.name}
                    </span>
                    <span className="mt-1 rounded bg-[#1d1b18] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-[#e6e2dc] transition-colors group-hover:bg-black group-hover:text-white">
                      Tap to Vote
                    </span>
                  </button>
                );
              })}
            </div>
          </main>
          <div className="pointer-events-none fixed bottom-0 mx-auto w-full max-w-[480px] bg-gradient-to-t from-[#fef9ee] via-[#fef9ee] to-transparent px-6 pb-6 pt-8">
            <button
              onClick={endGame}
              className="pointer-events-auto flex h-[44px] w-full items-center justify-center rounded-lg border border-[#cbc6bd] bg-[#fef9ee] text-[15px] text-[#1d1c16] transition-all hover:bg-[#f9f3e9] active:translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              Skip to Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View 2: Private Vote Screen
  const currentVoter = players.find(p => p.id === selectedVoterId);
  const suspects = players.filter(p => p.id !== selectedVoterId);

  const handleConfirmVote = () => {
    if (selectedVoterId !== null && selectedSuspectId !== null) {
      playSound("vote");
      vibrate([30, 50, 30]);
      castVote(selectedVoterId, selectedSuspectId);
      nextVoter();
      setSelectedVoterId(null);
      setSelectedSuspectId(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1a1a1a] p-0 sm:p-6">
      <main className="relative flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-[#1a1a1a] text-white sm:h-[800px] sm:max-h-[100dvh] sm:rounded-2xl">
        {/* Top Section */}
        <header className="flex flex-shrink-0 flex-col items-center gap-2 px-6 pt-12 text-center">
          <div className="flex items-center gap-2 text-[13px] text-[#a3a3a3]">
            <EyeOff className="h-4 w-4" />
            <span>Keep this screen hidden</span>
          </div>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#333] bg-[#222] px-4 py-1.5">
            <User className="h-4 w-4 text-[#a3a3a3]" />
            <span className="text-[13px]">Voting as: {currentVoter?.name}</span>
          </div>
        </header>

        {/* Title Section */}
        <section className="flex-shrink-0 px-6 py-8 text-center">
          <h1 className="mb-2 font-display text-[38px] font-bold leading-tight tracking-tight">
            Who is the Impostor?
          </h1>
          <p className="text-[15px] text-[#a3a3a3]">
            Select the player you suspect.
          </p>
        </section>

        {/* Voting List */}
        <section className="custom-scrollbar flex-1 overflow-y-auto px-6 pb-[140px]">
          <div className="flex flex-col gap-2">
            {suspects.map(suspect => (
              <label
                key={suspect.id}
                className="group relative block cursor-pointer"
              >
                <input
                  type="radio"
                  name="vote"
                  value={suspect.id}
                  checked={selectedSuspectId === suspect.id}
                  onChange={() => setSelectedSuspectId(suspect.id)}
                  className="peer sr-only"
                />
                <div
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-4 transition-all duration-200",
                    selectedSuspectId === suspect.id
                      ? "border-white bg-white/10"
                      : "border-[#333] bg-[#222] group-hover:bg-[#2a2a2a]",
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#333] text-[20px] font-semibold">
                      {suspect.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[20px] font-semibold">
                      {suspect.name}
                    </span>
                  </div>
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#555] transition-colors peer-checked:border-white">
                    <div
                      className={cn(
                        "h-3 w-3 rounded-full bg-white transition-transform duration-200",
                        selectedSuspectId === suspect.id
                          ? "scale-100"
                          : "scale-0",
                      )}
                    ></div>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Bottom Action Area */}
        <footer className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a] to-transparent p-6 pb-8">
          <p className="w-full text-center text-[13px] text-[#a3a3a3]">
            Tap confirm before passing the phone
          </p>
          <button
            onClick={handleConfirmVote}
            disabled={selectedSuspectId === null}
            className="flex h-[52px] w-full items-center justify-center rounded-lg bg-white text-[20px] font-semibold text-black transition-all active:scale-[0.98] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-30"
          >
            CONFIRM VOTE
          </button>
        </footer>
      </main>
    </div>
  );
}
