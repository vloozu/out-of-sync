import { motion } from 'motion/react';
import { BookOpen, PlusCircle, Users } from 'lucide-react';
import { useState } from 'react';
import { playClick } from '../utils/sound.ts';
import { PierStage } from './PierStage.tsx';

interface MainMenuProps {
  initialJoinCode?: string;
  wsConnected: boolean;
  isBusy: boolean;
  errorMessage: string | null;
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomCode: string, playerName: string) => void;
  onOpenComicPreview: () => void;
  onClearError: () => void;
}

export function MainMenu({
  initialJoinCode = '',
  wsConnected,
  isBusy,
  errorMessage,
  onCreateRoom,
  onJoinRoom,
  onOpenComicPreview,
  onClearError,
}: MainMenuProps) {
  const [mode, setMode] = useState<'create' | 'join' | null>(
    initialJoinCode ? 'join' : null
  );
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState(initialJoinCode);

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    onCreateRoom(playerName.trim() || 'Player 1');
  };

  const handleSubmitJoin = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    onJoinRoom(roomCodeInput.trim().toUpperCase(), playerName.trim() || 'Player 2');
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Hero Section */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0E7490]">
              Two-Player Cooperative Party Game
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.05]">
              OUT OF SYNC
            </h1>
            <p className="text-lg font-semibold text-[#334155]">
              How well do you really think alike?
            </p>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
            That evil fish in a wheelchair has Wendy the worm dangling over Planaria Port.
            Answer three rounds identically—without peeking—to keep her dry!
          </p>

          {/* Primary Menu Buttons */}
          {mode === null && (
            <div className="flex flex-col gap-3 pt-1 sm:flex-row lg:flex-col">
              <button
                type="button"
                disabled={!wsConnected || isBusy}
                onClick={() => {
                  playClick();
                  onClearError();
                  setMode('create');
                }}
                className="comic-btn flex items-center justify-center gap-2.5 rounded-2xl bg-[#FDE047] px-6 py-4 text-base font-extrabold text-[#0F172A] hover:bg-[#FACC15]"
              >
                <PlusCircle className="h-5 w-5" />
                <span>CREATE A ROOM</span>
              </button>

              <button
                type="button"
                disabled={!wsConnected || isBusy}
                onClick={() => {
                  playClick();
                  onClearError();
                  setMode('join');
                }}
                className="comic-btn flex items-center justify-center gap-2.5 rounded-2xl bg-[#5EEAD4] px-6 py-4 text-base font-extrabold text-[#0F172A] hover:bg-[#2DD4BF]"
              >
                <Users className="h-5 w-5" />
                <span>JOIN A ROOM</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenComicPreview();
                }}
                className="inline-flex items-center justify-center gap-2 self-start pt-1 text-sm font-bold text-[#0E7490] underline decoration-2 underline-offset-4 hover:text-[#0F172A]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Watch Starter Story Comic</span>
              </button>
            </div>
          )}

          {/* Create Room Form */}
          {mode === 'create' && (
            <motion.form
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmitCreate}
              className="comic-card space-y-4 rounded-2xl bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Create a Room
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onClearError();
                    setMode(null);
                  }}
                  className="text-xs font-bold text-[#64748B] hover:text-[#0F172A]"
                >
                  Back
                </button>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#475569]">
                  Your Nickname
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g. Worm Buddy 1"
                  className="w-full rounded-xl border-2 border-[#0F172A] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                />
              </label>

              {errorMessage && (
                <p className="rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#991B1B]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={!wsConnected || isBusy}
                className="comic-btn w-full rounded-xl bg-[#FDE047] px-5 py-3 text-sm font-extrabold text-[#0F172A]"
              >
                {isBusy ? 'Creating Room...' : 'Generate Room Code'}
              </button>
            </motion.form>
          )}

          {/* Join Room Form */}
          {mode === 'join' && (
            <motion.form
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmitJoin}
              className="comic-card space-y-4 rounded-2xl bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Join a Room
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onClearError();
                    setMode(null);
                  }}
                  className="text-xs font-bold text-[#64748B] hover:text-[#0F172A]"
                >
                  Back
                </button>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#475569]">
                  Room Code
                </span>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="e.g. K7M2P"
                  className="font-mono-code w-full rounded-xl border-2 border-[#0F172A] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-bold tracking-widest uppercase text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-[#475569]">
                  Your Nickname
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g. Worm Buddy 2"
                  className="w-full rounded-xl border-2 border-[#0F172A] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </label>

              {errorMessage && (
                <p className="rounded-lg bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#991B1B]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={!wsConnected || isBusy || roomCodeInput.trim().length < 4}
                className="comic-btn w-full rounded-xl bg-[#5EEAD4] px-5 py-3 text-sm font-extrabold text-[#0F172A]"
              >
                {isBusy ? 'Joining...' : 'Join Partner'}
              </button>
            </motion.form>
          )}
        </div>

        {/* Large Hero Illustration */}
        <div className="lg:col-span-7">
          <PierStage wormStage={0} phase="PREVIEW" p1Name="You" p2Name="Partner" />
        </div>
      </div>

      {/* Concise How to Play Section */}
      <section className="comic-card rounded-2xl bg-white p-5 sm:p-6">
        <h2 className="font-display text-xl font-extrabold text-[#0F172A]">
          How to Play
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border-2 border-[#0F172A] bg-[#FEF9C3]/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#92400E]">
              Round 1 · Easy
            </p>
            <h3 className="font-display mt-1 text-base font-bold text-[#0F172A]">
              The Choice
            </h3>
            <p className="mt-1 text-sm text-[#334155]">
              Both players secretly pick one of three cards. Pick the exact same card to stay in sync!
            </p>
          </div>

          <div className="rounded-xl border-2 border-[#0F172A] bg-[#CCFBF1]/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F766E]">
              Round 2 · Medium
            </p>
            <h3 className="font-display mt-1 text-base font-bold text-[#0F172A]">
              Finish the Sentence
            </h3>
            <p className="mt-1 text-sm text-[#334155]">
              Complete the exact same sentence prompt independently. Spelling &amp; caps are forgiven!
            </p>
          </div>

          <div className="rounded-xl border-2 border-[#0F172A] bg-[#FCE7F3]/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#9D174D]">
              Round 3 · Hard
            </p>
            <h3 className="font-display mt-1 text-base font-bold text-[#0F172A]">
              Put Them in Order
            </h3>
            <p className="mt-1 text-sm text-[#334155]">
              Drag three cards into your exact ranking from #1 to #3. Survive all 3 rounds without 3 drops!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
