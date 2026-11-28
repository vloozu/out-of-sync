import { Check, Copy, Link2, Play, UserCheck, Clock } from 'lucide-react';
import { useState } from 'react';
import type { PlayerSlot, PublicRoomState } from '../shared/gameTypes.ts';
import { playClick } from '../utils/sound.ts';

interface LobbyRoomProps {
  roomState: PublicRoomState;
  playerSlot: PlayerSlot;
  errorMessage: string | null;
  onStartGame: (skipComic?: boolean) => void;
  onLeaveRoom: () => void;
}

export function LobbyRoom({
  roomState,
  playerSlot,
  errorMessage,
  onStartGame,
  onLeaveRoom,
}: LobbyRoomProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const p1 = roomState.players.p1;
  const p2 = roomState.players.p2;
  const bothJoined = Boolean(p1 && p2);
  const isHost = playerSlot === 'p1';

  const handleCopyCode = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(roomState.roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyLink = async () => {
    playClick();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', roomState.roomCode);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="comic-card rounded-2xl bg-white p-6 sm:p-8 text-center space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0E7490]">
            Private Multiplayer Room · Max 2 Players
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            {bothJoined ? 'Both Worms Ready!' : 'Waiting for your partner to join...'}
          </h2>
        </div>

        {/* Room Code Box */}
        <div className="mx-auto max-w-sm rounded-2xl border-2 border-[#0F172A] bg-[#FEF9C3] p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#92400E]">
            Share This Room Code
          </p>
          <div className="font-mono-code text-4xl font-bold tracking-[0.22em] text-[#0F172A]">
            {roomState.roomCode}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A]"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedCode ? 'Copied Code!' : 'Copy Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A]"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Link2 className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copied Invite Link!' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>

        {/* Player Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-left">
          <div className="rounded-xl border-2 border-[#0F172A] bg-[#FFE4E6]/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-[#9F1239]">
                Player 1 · Host
              </span>
              <UserCheck className="h-4 w-4 text-[#059669]" />
            </div>
            <p className="font-display mt-1 text-lg font-bold text-[#0F172A] truncate">
              {p1?.name ?? 'Player 1'} {playerSlot === 'p1' ? '(You)' : ''}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#047857]">
              {p1?.connected ? 'Connected' : 'Reconnecting...'}
            </p>
          </div>

          <div
            className={`rounded-xl border-2 p-4 ${
              p2
                ? 'border-[#0F172A] bg-[#CCFBF1]/60'
                : 'border-dashed border-slate-400 bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-[#0F766E]">
                Player 2 · Partner
              </span>
              {p2 ? (
                <UserCheck className="h-4 w-4 text-[#059669]" />
              ) : (
                <Clock className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <p className="font-display mt-1 text-lg font-bold text-[#0F172A] truncate">
              {p2 ? `${p2.name}${playerSlot === 'p2' ? ' (You)' : ''}` : 'Empty Seat'}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#475569]">
              {p2
                ? p2.connected
                  ? 'Connected'
                  : 'Reconnecting...'
                : 'Waiting for someone to join...'}
            </p>
          </div>
        </div>

        {errorMessage && (
          <p className="rounded-xl bg-[#FEE2E2] px-4 py-2 text-xs font-bold text-[#991B1B]">
            {errorMessage}
          </p>
        )}

        {/* Start Game Controls */}
        <div className="flex flex-col items-center gap-3 pt-2">
          {isHost ? (
            <>
              <button
                type="button"
                disabled={!bothJoined}
                onClick={() => {
                  playClick();
                  onStartGame(false);
                }}
                className="comic-btn inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-[#34D399] px-8 py-3.5 text-base font-extrabold text-[#0F172A] hover:bg-[#10B981]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>START GAME</span>
              </button>
              {bothJoined && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onStartGame(true);
                  }}
                  className="text-xs font-bold text-[#64748B] underline underline-offset-4 hover:text-[#0F172A]"
                >
                  Skip Starter Comic &amp; Jump Straight to Round 1
                </button>
              )}
            </>
          ) : (
            <div className="rounded-xl border-2 border-[#0F172A] bg-[#F1F5F9] px-5 py-3 text-sm font-bold text-[#334155]">
              Waiting for {p1?.name ?? 'Host'} to press START GAME...
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              onLeaveRoom();
            }}
            className="text-xs font-bold text-[#64748B] hover:text-[#DC2626]"
          >
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}
