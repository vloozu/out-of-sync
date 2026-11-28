import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, FastForward } from 'lucide-react';
import { useEffect } from 'react';
import { playClick } from '../utils/sound.ts';

export interface ComicPanelItem {
  id: number;
  src: string;
  caption: string;
}

export const STARTER_COMIC_PANELS: ComicPanelItem[] = [
  {
    id: 1,
    src: '/assets/aistudio/Panel_1_fb0e9f92.png',
    caption: 'Panel 1 · Welcome to Planaria Port — a peaceful harbour until today.',
  },
  {
    id: 2,
    src: '/assets/aistudio/Panel_2_12f5e41c.png',
    caption: 'Panel 2 · Two worm buddies race down the docks after a fishy kidnapper!',
  },
  {
    id: 3,
    src: '/assets/aistudio/Panel_3_7b79c9bb.png',
    caption: 'Panel 3 · A shadowy figure waits at the end of the pier...',
  },
  {
    id: 4,
    src: '/assets/aistudio/Panel_4_8c5ac06f.png',
    caption: 'Panel 4 · Oh no! It’s the evil fish — and he has Wendy!',
  },
  {
    id: 5,
    src: '/assets/aistudio/Panel_6_06716689.png',
    caption: 'Panel 5 · SPLASH! Wendy is one slip away from becoming fish food!',
  },
  {
    id: 6,
    src: '/assets/aistudio/Panel_7_01d58be9.png',
    caption: 'Panel 6 · He’ll give you one twisted chance to save your beloved Wendy...',
  },
  {
    id: 7,
    src: '/assets/aistudio/Panel_8_72b32a41.png',
    caption: 'Panel 7 · To keep her above the water, you MUST think alike!',
  },
];

interface ComicIntroProps {
  currentIndex: number;
  onSelectPanel: (idx: number) => void;
  onFinish: () => void;
  isMultiplayerSync?: boolean;
}

export function ComicIntro({
  currentIndex,
  onSelectPanel,
  onFinish,
  isMultiplayerSync = false,
}: ComicIntroProps) {
  const safeIndex = Math.max(0, Math.min(STARTER_COMIC_PANELS.length - 1, currentIndex));
  const panel = STARTER_COMIC_PANELS[safeIndex];
  const isLast = safeIndex === STARTER_COMIC_PANELS.length - 1;

  // Gently pop through panels automatically every 3.4s in multiplayer so both players experience them one-by-one
  useEffect(() => {
    if (!isMultiplayerSync) return;
    const timer = window.setTimeout(() => {
      if (safeIndex < STARTER_COMIC_PANELS.length - 1) {
        onSelectPanel(safeIndex + 1);
      }
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [isMultiplayerSync, safeIndex, onSelectPanel]);

  const handleNext = () => {
    playClick();
    if (isLast) {
      onFinish();
    } else {
      onSelectPanel(safeIndex + 1);
    }
  };

  const handlePrev = () => {
    playClick();
    if (safeIndex > 0) {
      onSelectPanel(safeIndex - 1);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0E7490]">
            Starter Comic · Panel {safeIndex + 1} of {STARTER_COMIC_PANELS.length}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            The Kidnapping of Wendy
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            playClick();
            onFinish();
          }}
          className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#FEF3C7] whitespace-nowrap shrink-0"
        >
          <span>{isMultiplayerSync ? 'Skip to Round 1' : 'Back to Menu'}</span>
          <FastForward className="h-4 w-4" />
        </button>
      </div>

      {/* Main Pop-Up Comic Frame */}
      <div className="comic-card overflow-hidden rounded-2xl bg-white p-3 sm:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={panel.id}
            initial={{ opacity: 0, scale: 0.86, rotate: -1.5, y: 16 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="space-y-3"
          >
            <div className="overflow-hidden rounded-xl border-2 border-[#0F172A] bg-white">
              <img
                src={panel.src}
                alt={panel.caption}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[360px] w-full object-contain bg-white p-1"
              />
            </div>
            <p className="text-center text-sm sm:text-base font-semibold text-[#1E293B]">
              {panel.caption}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Panel Strip Thumbnails + Controls */}
        <div className="mt-4 flex flex-col gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {STARTER_COMIC_PANELS.map((p, idx) => {
              const unlocked = idx <= safeIndex;
              const active = idx === safeIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    onSelectPanel(idx);
                  }}
                  aria-label={`View comic panel ${idx + 1}`}
                  className={`h-9 w-9 sm:h-10 sm:w-10 rounded-lg border-2 font-mono-code text-xs font-bold transition-transform ${
                    active
                      ? 'border-[#0F172A] bg-[#FDE047] text-[#0F172A] scale-110 shadow-[0_2px_0_#0F172A]'
                      : unlocked
                      ? 'border-[#0F172A] bg-[#CCFBF1] text-[#0F172A]'
                      : 'border-slate-300 bg-slate-100 text-slate-400 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="comic-btn inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#0F172A] whitespace-nowrap"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className={`comic-btn inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-bold text-[#0F172A] whitespace-nowrap ${
                isLast ? 'bg-[#34D399] hover:bg-[#10B981]' : 'bg-[#FDE047] hover:bg-[#FACC15]'
              }`}
            >
              <span>
                {isLast
                  ? isMultiplayerSync
                    ? 'Start Round 1!'
                    : 'Done Reading'
                  : 'Next Panel'}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
