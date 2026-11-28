import { Check, LogOut, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ComicIntro } from './components/ComicIntro.tsx';
import { LobbyRoom } from './components/LobbyRoom.tsx';
import { MainMenu } from './components/MainMenu.tsx';
import { PierStage } from './components/PierStage.tsx';
import { RoundChallenge } from './components/RoundChallenge.tsx';
import { useMultiplayerGame } from './hooks/useMultiplayerGame.ts';
import type { RoundNumber } from './shared/gameTypes.ts';
import {
  playClick,
  playMismatchDrop,
  playSplashLose,
  playSyncMatch,
  playVictoryFanfare,
  setSoundMuted,
} from './utils/sound.ts';

const ROUND_LABELS: { round: RoundNumber; label: string }[] = [
  { round: 1, label: 'Round 1: Choice' },
  { round: 2, label: 'Round 2: Sentence' },
  { round: 3, label: 'Round 3: Order' },
];

export default function App() {
  const {
    wsConnected,
    roomState,
    playerSlot,
    errorMessage,
    isBusy,
    createRoom,
    joinRoom,
    startGame,
    setComicPanel,
    finishComic,
    submitAnswer,
    nextRound,
    playAgain,
    leaveRoom,
    clearError,
  } = useMultiplayerGame();

  const [muted, setMuted] = useState(false);
  const [soloComicPreview, setSoloComicPreview] = useState(false);
  const [soloComicIndex, setSoloComicIndex] = useState(0);

  // Read optional ?room=CODE invite query param on mount
  const [inviteCode] = useState(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  });

  // Trigger audio cues on synchronized server phase/result transitions
  const lastResolvedAtRef = useRef<number | null>(null);
  useEffect(() => {
    if (!roomState?.lastResult) return;
    const { resolvedAt, matched } = roomState.lastResult;
    if (lastResolvedAtRef.current === resolvedAt) return;
    lastResolvedAtRef.current = resolvedAt;

    if (roomState.phase === 'GAME_OVER') {
      playSplashLose();
    } else if (roomState.phase === 'VICTORY') {
      playVictoryFanfare();
    } else if (matched) {
      playSyncMatch();
    } else {
      playMismatchDrop();
    }
  }, [roomState?.lastResult, roomState?.phase]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playClick();
  };

  const inActiveGameplay =
    roomState &&
    (roomState.phase === 'PLAYING' ||
      roomState.phase === 'RESULT' ||
      roomState.phase === 'VICTORY' ||
      roomState.phase === 'GAME_OVER');

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F8FA] text-[#0F172A]">
      {/* Clean Single-Row Top Header */}
      <header className="w-full border-b-2 border-[#0F172A] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap">
              OUT OF SYNC
            </span>
            {roomState && (
              <span className="font-mono-code text-xs font-bold text-[#0E7490] whitespace-nowrap">
                · Room {roomState.roomCode}
              </span>
            )}
          </div>

          {/* Active Players & Sound Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            {roomState && (
              <div className="hidden md:flex items-center gap-2 text-xs font-bold text-[#334155] whitespace-nowrap">
                <span className={roomState.players.p1?.connected ? 'text-[#059669]' : 'text-[#D97706]'}>
                  {roomState.players.p1?.name ?? 'P1'}
                  {!roomState.players.p1?.connected ? ' (Offline)' : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span className={roomState.players.p2?.connected ? 'text-[#059669]' : 'text-[#64748B]'}>
                  {roomState.players.p2
                    ? `${roomState.players.p2.name}${!roomState.players.p2.connected ? ' (Offline)' : ''}`
                    : 'Waiting for P2'}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#FEF9C3]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {roomState && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  leaveRoom();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-[#0F172A] bg-white px-3 text-xs font-bold text-[#0F172A] hover:bg-[#FEE2E2] whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Exit Room</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Global transient error banner when inside a room */}
        {roomState && errorMessage && (
          <div className="mx-auto mb-4 flex max-w-4xl items-center justify-between gap-3 rounded-xl border-2 border-[#0F172A] bg-[#FEE2E2] px-4 py-2.5 text-sm font-bold text-[#991B1B]">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-xs underline underline-offset-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Not in a room yet: Solo Comic Preview or Main Menu */}
        {!roomState && soloComicPreview && (
          <ComicIntro
            currentIndex={soloComicIndex}
            onSelectPanel={setSoloComicIndex}
            onFinish={() => {
              setSoloComicPreview(false);
              setSoloComicIndex(0);
            }}
            isMultiplayerSync={false}
          />
        )}

        {!roomState && !soloComicPreview && (
          <MainMenu
            initialJoinCode={inviteCode}
            wsConnected={wsConnected}
            isBusy={isBusy}
            errorMessage={errorMessage}
            onCreateRoom={createRoom}
            onJoinRoom={joinRoom}
            onOpenComicPreview={() => {
              setSoloComicIndex(0);
              setSoloComicPreview(true);
            }}
            onClearError={clearError}
          />
        )}

        {/* 2. Room Lobby */}
        {roomState && playerSlot && roomState.phase === 'LOBBY' && (
          <LobbyRoom
            roomState={roomState}
            playerSlot={playerSlot}
            errorMessage={errorMessage}
            onStartGame={startGame}
            onLeaveRoom={leaveRoom}
          />
        )}

        {/* 3. Synchronized Starter Comic Intro before Round 1 */}
        {roomState && roomState.phase === 'COMIC_INTRO' && (
          <ComicIntro
            currentIndex={roomState.comicPanelIndex}
            onSelectPanel={setComicPanel}
            onFinish={finishComic}
            isMultiplayerSync
          />
        )}

        {/* 4. Active Gameplay Screen (Top Round Tracker -> Center Fish & Worm Stage -> Bottom Challenge) */}
        {inActiveGameplay && roomState && playerSlot && (
          <div className="mx-auto w-full max-w-4xl space-y-5">
            {/* Round Progress Bar */}
            <nav
              aria-label="Game round progress"
              className="grid grid-cols-3 gap-2 sm:gap-3"
            >
              {ROUND_LABELS.map((item) => {
                const isCompleted =
                  roomState.phase === 'VICTORY' ||
                  item.round < roomState.currentRound ||
                  (item.round === roomState.currentRound &&
                    roomState.phase === 'RESULT');
                const isCurrent =
                  item.round === roomState.currentRound &&
                  roomState.phase !== 'VICTORY';

                return (
                  <div
                    key={item.round}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                      isCompleted
                        ? 'border-[#0F172A] bg-[#D1FAE5] text-[#065F46]'
                        : isCurrent
                        ? 'border-[#0F172A] bg-[#FDE047] text-[#0F172A] shadow-[0_3px_0_#0F172A]'
                        : 'border-slate-300 bg-white/75 text-slate-500'
                    }`}
                  >
                    {isCompleted && <Check className="h-4 w-4 shrink-0" />}
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </nav>

            {/* Center: Evil Fish + Fishing Rod + Dangling Wendy + Water */}
            <PierStage
              wormStage={roomState.wormStage}
              phase={roomState.phase}
              lastMatched={roomState.lastResult?.matched ?? null}
              p1Name={roomState.players.p1?.name ?? 'Player 1'}
              p2Name={roomState.players.p2?.name ?? 'Player 2'}
              compact
            />

            {/* Bottom: Interactive Round Challenge / Reveal / End Screen */}
            <RoundChallenge
              roomState={roomState}
              playerSlot={playerSlot}
              onSubmitAnswer={submitAnswer}
              onNextRound={nextRound}
              onPlayAgain={playAgain}
            />
          </div>
        )}
      </main>
    </div>
  );
}
