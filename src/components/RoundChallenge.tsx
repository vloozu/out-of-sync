import { motion, Reorder } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  Lock,
  RotateCcw,
  Sparkles,
  Waves,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  ChoiceCard,
  PlayerSlot,
  PublicRoomState,
  RoundNumber,
} from '../shared/gameTypes.ts';
import { playClick, playLockIn } from '../utils/sound.ts';

interface RoundChallengeProps {
  roomState: PublicRoomState;
  playerSlot: PlayerSlot;
  onSubmitAnswer: (round: RoundNumber, answer: string | string[]) => void;
  onNextRound: () => void;
  onPlayAgain: () => void;
}

export function RoundChallenge({
  roomState,
  playerSlot,
  onSubmitAnswer,
  onNextRound,
  onPlayAgain,
}: RoundChallengeProps) {
  const { phase, currentRound, currentChallenge, players, lastResult, history } =
    roomState;
  const me = players[playerSlot];
  const partnerSlot: PlayerSlot = playerSlot === 'p1' ? 'p2' : 'p1';
  const partner = players[partnerSlot];

  const mySubmitted = Boolean(me?.hasSubmitted);
  const partnerSubmitted = Boolean(partner?.hasSubmitted);

  // Local draft states per round
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [sentenceText, setSentenceText] = useState('');
  const [orderedCards, setOrderedCards] = useState<ChoiceCard[]>([]);

  // Reset local draft cleanly when challenge changes
  useEffect(() => {
    setSelectedCardId(null);
    setSentenceText('');
    if (currentChallenge && currentChallenge.round === 3) {
      setOrderedCards([...currentChallenge.cards]);
    } else {
      setOrderedCards([]);
    }
  }, [currentChallenge?.id, phase]);

  const moveCard = (index: number, direction: -1 | 1) => {
    if (mySubmitted) return;
    const target = index + direction;
    if (target < 0 || target >= orderedCards.length) return;
    playClick();
    const copy = [...orderedCards];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setOrderedCards(copy);
  };

  // --- RESULT PHASE (after Round 1 or 2) ---
  if (phase === 'RESULT' && lastResult) {
    const p1Name = players.p1?.name ?? 'Player 1';
    const p2Name = players.p2?.name ?? 'Player 2';

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="comic-card rounded-2xl bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
            Round {lastResult.round} Reveal
          </p>
          <h3
            className={`font-display text-2xl sm:text-3xl font-extrabold ${
              lastResult.matched ? 'text-[#059669]' : 'text-[#DC2626]'
            }`}
          >
            {lastResult.matched
              ? "You're on the same wavelength!"
              : 'Not quite in sync!'}
          </h3>
          <p className="text-sm font-medium text-[#475569]">
            {lastResult.matched
              ? 'Wendy stays put! Great minds think alike.'
              : 'Wendy dropped one notch closer to the hungry fish below!'}
          </p>
        </div>

        {/* Side-by-side answer comparison */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border-2 border-[#0F172A] bg-[#FFE4E6]/50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#9F1239]">
              {p1Name} {playerSlot === 'p1' ? '(You)' : ''}
            </p>
            <AnswerDisplay answer={lastResult.p1AnswerDisplay} />
          </div>

          <div className="rounded-xl border-2 border-[#0F172A] bg-[#CCFBF1]/50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F766E]">
              {p2Name} {playerSlot === 'p2' ? '(You)' : ''}
            </p>
            <AnswerDisplay answer={lastResult.p2AnswerDisplay} />
          </div>
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              playClick();
              onNextRound();
            }}
            className="comic-btn inline-flex items-center gap-2 rounded-2xl bg-[#FDE047] px-7 py-3.5 text-base font-extrabold text-[#0F172A] hover:bg-[#FACC15]"
          >
            <span>Continue to Round {currentRound + 1}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </motion.div>
    );
  }

  // --- VICTORY OR GAME OVER PHASE ---
  if (phase === 'VICTORY' || phase === 'GAME_OVER') {
    const isWin = phase === 'VICTORY';
    const p1Name = players.p1?.name ?? 'Player 1';
    const p2Name = players.p2?.name ?? 'Player 2';

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`comic-card rounded-2xl p-6 sm:p-7 space-y-6 ${
          isWin ? 'bg-[#ECFDF5]' : 'bg-[#FEF2F2]'
        }`}
      >
        <div className="text-center space-y-2">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#0F172A] bg-white">
            {isWin ? (
              <Sparkles className="h-6 w-6 text-[#059669]" />
            ) : (
              <Waves className="h-6 w-6 text-[#DC2626]" />
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
            {isWin ? 'YOU SAVED WENDY!' : 'GAME OVER!'}
          </h2>
          <p className="text-base sm:text-lg font-bold text-[#334155]">
            {isWin
              ? "You're perfectly in sync!"
              : "Well... you're definitely out of sync!"}
          </p>
        </div>

        {/* Round-by-Round Recap */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
            Final Round Recap
          </p>
          {history.map((item) => (
            <div
              key={item.round}
              className="flex flex-col gap-2 rounded-xl border-2 border-[#0F172A] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#0F172A] text-xs font-extrabold ${
                    item.matched ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEE2E2] text-[#991B1B]'
                  }`}
                >
                  R{item.round}
                </span>
                <span className="text-xs font-bold uppercase tracking-wide text-[#475569]">
                  {item.matched ? 'Matched' : 'Mismatched'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm font-semibold text-[#0F172A] sm:text-right">
                <div>
                  <span className="block text-[11px] font-bold text-[#9F1239]">{p1Name}</span>
                  <span className="break-words">
                    {Array.isArray(item.p1AnswerDisplay)
                      ? item.p1AnswerDisplay.join(' → ')
                      : item.p1AnswerDisplay}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold text-[#0F766E]">{p2Name}</span>
                  <span className="break-words">
                    {Array.isArray(item.p2AnswerDisplay)
                      ? item.p2AnswerDisplay.join(' → ')
                      : item.p2AnswerDisplay}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              playClick();
              onPlayAgain();
            }}
            className="comic-btn inline-flex items-center gap-2 rounded-2xl bg-[#FDE047] px-8 py-4 text-base font-extrabold text-[#0F172A] hover:bg-[#FACC15]"
          >
            <RotateCcw className="h-5 w-5" />
            <span>PLAY AGAIN</span>
          </button>
        </div>
      </motion.div>
    );
  }

  // --- ACTIVE PLAYING PHASE ---
  if (!currentChallenge) return null;

  return (
    <div className="comic-card rounded-2xl bg-white p-5 sm:p-6 space-y-5">
      {/* Header Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0E7490]">
          Round {currentRound} of 3 ·{' '}
          {currentRound === 1
            ? 'The Choice (Easy)'
            : currentRound === 2
            ? 'Finish the Sentence (Medium)'
            : 'Put Them in Order (Hard)'}
        </span>

        {/* Partner Private Status Indicator (never leaks answer!) */}
        <span className="text-xs font-bold text-[#475569]">
          {partner?.name ?? 'Partner'}:{' '}
          {partnerSubmitted ? (
            <span className="text-[#059669]">✓ Locked in</span>
          ) : (
            <span className="text-[#D97706]">Thinking...</span>
          )}
        </span>
      </div>

      {/* Waiting Banner if player already submitted */}
      {mySubmitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border-2 border-[#0F172A] bg-[#CCFBF1] p-6 text-center space-y-2"
        >
          <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0F172A] bg-white">
            <Lock className="h-5 w-5 text-[#0F766E]" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-[#0F172A]">
            Your answer is locked in!
          </h3>
          <p className="text-sm font-semibold text-[#115E59]">
            Waiting for {partner?.name ?? 'your partner'} to submit...
          </p>
        </motion.div>
      ) : (
        <>
          {/* ROUND 1: THREE CARDS */}
          {currentChallenge.round === 1 && (
            <div className="space-y-4">
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                {currentChallenge.prompt}
              </h3>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {currentChallenge.cards.map((card) => {
                  const active = selectedCardId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setSelectedCardId(card.id);
                      }}
                      style={{ backgroundColor: active ? '#FDE047' : card.accent }}
                      className={`comic-btn flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-3 rounded-2xl p-4 sm:p-6 text-left sm:text-center transition-transform ${
                        active ? 'ring-4 ring-[#0F172A]/20 -translate-y-1' : ''
                      }`}
                    >
                      <span className="text-4xl sm:text-5xl" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <span className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                        {card.label}
                      </span>
                      {active && (
                        <CheckCircle2 className="h-5 w-5 text-[#0F172A] sm:mt-1 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={!selectedCardId}
                  onClick={() => {
                    if (!selectedCardId) return;
                    playLockIn();
                    onSubmitAnswer(1, selectedCardId);
                  }}
                  className="comic-btn w-full sm:w-auto rounded-2xl bg-[#34D399] px-7 py-3.5 text-base font-extrabold text-[#0F172A] hover:bg-[#10B981]"
                >
                  Lock In Choice
                </button>
              </div>
            </div>
          )}

          {/* ROUND 2: FINISH THE SENTENCE */}
          {currentChallenge.round === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!sentenceText.trim()) return;
                playLockIn();
                onSubmitAnswer(2, sentenceText.trim());
              }}
              className="space-y-4"
            >
              <div className="rounded-2xl border-2 border-[#0F172A] bg-[#F8FAFC] p-5">
                <p className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#0F172A]">
                  “{currentChallenge.promptPrefix}{' '}
                  <span className="inline-block min-w-[110px] border-b-4 border-dashed border-[#0EA5E9] px-2 text-[#0E7490]">
                    {sentenceText.trim() || '______'}
                  </span>
                  {currentChallenge.promptSuffix}”
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  maxLength={60}
                  autoFocus
                  value={sentenceText}
                  onChange={(e) => setSentenceText(e.target.value)}
                  placeholder={currentChallenge.placeholder}
                  aria-label="Complete the sentence"
                  className="flex-1 rounded-2xl border-2 border-[#0F172A] bg-white px-4 py-3.5 text-base font-bold text-[#0F172A] placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                />
                <button
                  type="submit"
                  disabled={sentenceText.trim().length === 0}
                  className="comic-btn rounded-2xl bg-[#34D399] px-7 py-3.5 text-base font-extrabold text-[#0F172A] hover:bg-[#10B981] whitespace-nowrap"
                >
                  Lock In Answer
                </button>
              </div>
              <p className="text-xs font-medium text-[#64748B]">
                Tip: Capitalisation, extra spaces, and punctuation are ignored automatically.
              </p>
            </form>
          )}

          {/* ROUND 3: PUT THEM IN ORDER */}
          {currentChallenge.round === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  {currentChallenge.prompt}
                </h3>
                <p className="text-xs font-semibold text-[#64748B]">
                  Drag cards into order or tap the Up / Down arrows.
                </p>
              </div>

              <Reorder.Group
                axis="y"
                values={orderedCards}
                onReorder={(newOrder) => {
                  setOrderedCards(newOrder);
                }}
                className="space-y-2.5"
              >
                {orderedCards.map((card, index) => (
                  <Reorder.Item
                    key={card.id}
                    value={card}
                    style={{ backgroundColor: card.accent }}
                    className="comic-card-sm flex cursor-grab items-center justify-between gap-3 rounded-2xl p-3.5 sm:p-4 active:cursor-grabbing select-none"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-code inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-white text-sm font-extrabold text-[#0F172A]">
                        #{index + 1}
                      </span>
                      <GripVertical className="h-5 w-5 text-[#475569] shrink-0" />
                      <span className="text-2xl sm:text-3xl" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <span className="font-display text-base sm:text-lg font-extrabold text-[#0F172A]">
                        {card.label}
                      </span>
                    </div>

                    {/* Accessible Arrow Buttons for Mobile & Keyboard */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveCard(index, -1)}
                        aria-label={`Move ${card.label} up`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-white text-[#0F172A] disabled:opacity-35 hover:bg-[#FEF9C3]"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === orderedCards.length - 1}
                        onClick={() => moveCard(index, 1)}
                        aria-label={`Move ${card.label} down`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-white text-[#0F172A] disabled:opacity-35 hover:bg-[#FEF9C3]"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </Reorder.Item>
                ))}
              </Reorder.Group>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playLockIn();
                    onSubmitAnswer(
                      3,
                      orderedCards.map((c) => c.id)
                    );
                  }}
                  className="comic-btn w-full sm:w-auto rounded-2xl bg-[#34D399] px-7 py-3.5 text-base font-extrabold text-[#0F172A] hover:bg-[#10B981]"
                >
                  Lock In Order
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function AnswerDisplay({ answer }: { answer: string | string[] }) {
  if (Array.isArray(answer)) {
    return (
      <ol className="mt-2 space-y-1">
        {answer.map((item, idx) => (
          <li key={idx} className="text-sm sm:text-base font-bold text-[#0F172A]">
            <span className="font-mono-code mr-1.5 text-xs text-[#64748B]">
              {idx + 1}.
            </span>
            {item}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <p className="font-display mt-2 text-lg sm:text-xl font-extrabold text-[#0F172A] break-words">
      {answer}
    </p>
  );
}
