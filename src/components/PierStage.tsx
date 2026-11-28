import { motion } from 'motion/react';
import type { GamePhase } from '../shared/gameTypes.ts';

interface PierStageProps {
  wormStage: number; // 0 (high & safe), 1 (drop 1), 2 (danger close), 3 (splash!)
  phase?: GamePhase | 'PREVIEW';
  lastMatched?: boolean | null;
  p1Name?: string;
  p2Name?: string;
  compact?: boolean;
}

const WORM_Y_POSITIONS = [74, 134, 194, 260];

export function PierStage({
  wormStage,
  phase = 'PREVIEW',
  lastMatched = null,
  p1Name = 'P1',
  p2Name = 'P2',
  compact = false,
}: PierStageProps) {
  const clampedStage = Math.max(0, Math.min(3, wormStage));
  const wormY = WORM_Y_POSITIONS[clampedStage];
  const isSplashed = clampedStage >= 3 || phase === 'GAME_OVER';
  const isVictory = phase === 'VICTORY';
  const isDanger = clampedStage === 2 && !isVictory;

  // Rod tip coordinates
  const rodTipX = 432;
  const rodTipY = 48;

  const stageLabel =
    clampedStage === 0
      ? 'Safe & High'
      : clampedStage === 1
      ? 'Slipping Lower'
      : clampedStage === 2
      ? 'Dangerously Close!'
      : 'SPLASH!';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl comic-card bg-gradient-to-b from-[#E0F4FF] via-[#F2FAFF] to-[#BAE6FD] select-none ${
        compact ? 'h-[230px] sm:h-[260px]' : 'h-[250px] sm:h-[300px] md:h-[320px]'
      }`}
    >
      {/* Top-right Depth / Danger Meter */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-xl bg-white/95 px-3 py-1.5 comic-card-sm text-xs font-semibold text-[#0F172A]">
        <div className="flex items-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((lvl) => (
            <span
              key={lvl}
              className={`h-2.5 w-2.5 rounded-full border border-[#0F172A] transition-colors ${
                clampedStage > lvl
                  ? 'bg-[#EF4444]'
                  : clampedStage === lvl && lvl === 2
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#34D399]'
              }`}
            />
          ))}
        </div>
        <span className="whitespace-nowrap">
          Wendy: <strong className={isDanger || isSplashed ? 'text-[#DC2626]' : 'text-[#0F766E]'}>{stageLabel}</strong>
        </span>
      </div>

      {/* Reaction speech badge during Result / Victory / Game Over */}
      {phase === 'RESULT' && lastMatched !== null && (
        <motion.div
          initial={{ scale: 0.7, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className={`absolute top-3 left-3 z-20 rounded-xl px-3.5 py-1.5 comic-card-sm text-xs sm:text-sm font-bold ${
            lastMatched
              ? 'bg-[#D1FAE5] text-[#065F46]'
              : 'bg-[#FEE2E2] text-[#991B1B]'
          }`}
        >
          {lastMatched ? '✓ In Sync! Line held steady!' : '✗ Out of Sync! Wendy dropped!'}
        </motion.div>
      )}

      {isVictory && (
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute top-3 left-3 z-20 rounded-xl bg-[#FEF08A] px-3.5 py-1.5 comic-card-sm text-xs sm:text-sm font-bold text-[#0F172A]"
        >
          ★ Wendy survived! Perfectly in sync!
        </motion.div>
      )}

      {isSplashed && (
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute top-3 left-3 z-20 rounded-xl bg-[#FECACA] px-3.5 py-1.5 comic-card-sm text-xs sm:text-sm font-bold text-[#7F1D1D]"
        >
          SPLASH! Fish food!
        </motion.div>
      )}

      <svg
        viewBox="0 0 640 310"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Planaria Port stage showing the evil fish in a wheelchair dangling Wendy the worm. Wendy is currently ${stageLabel}.`}
      >
        <defs>
          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0891B2" />
            <stop offset="100%" stopColor="#0E7490" />
          </linearGradient>
        </defs>

        {/* Distant Planaria Port Skyline */}
        <g opacity="0.55">
          <path
            d="M0 198 Q70 170 155 190 Q240 165 320 195 L320 235 L0 235 Z"
            fill="#CBD5E1"
          />
          <rect x="26" y="164" width="22" height="36" rx="2" fill="#94A3B8" />
          <rect x="54" y="152" width="28" height="48" rx="2" fill="#94A3B8" />
          <rect x="90" y="172" width="18" height="28" rx="2" fill="#94A3B8" />
        </g>

        {/* Fluffy Cartoon Clouds */}
        <g fill="#FFFFFF" stroke="#0F172A" strokeWidth="2">
          <path d="M90 54 C90 42 108 38 116 46 C124 35 148 38 150 52 C160 53 164 66 154 70 L94 70 C82 70 80 56 90 54 Z" />
          <path d="M510 64 C510 54 526 50 532 57 C540 48 560 51 562 63 C570 64 573 75 564 78 L514 78 C504 78 503 66 510 64 Z" />
        </g>

        {/* Depth Markers on the Right */}
        <g fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" opacity="0.65">
          <line x1="540" y1="84" x2="615" y2="84" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="544" y="80" fill="#0F766E">SAFE</text>

          <line x1="540" y1="144" x2="615" y2="144" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="544" y="140" fill="#B45309">DROP 1</text>

          <line x1="540" y1="204" x2="615" y2="204" stroke="#DC2626" strokeDasharray="4 4" strokeWidth="1.5" />
          <text x="544" y="200" fill="#DC2626">DANGER</text>
        </g>

        {/* Back Water Layer */}
        <g className="animate-wave-slow">
          <path
            d="M-30 232 Q35 220 95 232 T225 232 T355 232 T485 232 T615 232 T700 232 L700 320 L-30 320 Z"
            fill="#22D3EE"
            opacity="0.55"
          />
        </g>

        {/* Wooden Pier */}
        <g>
          {/* Pier Pilings */}
          <rect x="44" y="198" width="16" height="90" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="138" y="198" width="16" height="90" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="234" y="198" width="16" height="90" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="308" y="198" width="16" height="90" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />

          {/* Pier Deck */}
          <rect x="0" y="182" width="340" height="22" rx="4" fill="#D97706" stroke="#0F172A" strokeWidth="3" />
          {/* Plank dividers */}
          <line x1="55" y1="182" x2="55" y2="204" stroke="#0F172A" strokeWidth="2" />
          <line x1="115" y1="182" x2="115" y2="204" stroke="#0F172A" strokeWidth="2" />
          <line x1="175" y1="182" x2="175" y2="204" stroke="#0F172A" strokeWidth="2" />
          <line x1="235" y1="182" x2="235" y2="204" stroke="#0F172A" strokeWidth="2" />
          <line x1="295" y1="182" x2="295" y2="204" stroke="#0F172A" strokeWidth="2" />
        </g>

        {/* Two Little Player Worms Cheering on the Pier */}
        <g transform="translate(46, 126)">
          {/* Player 1 Worm */}
          <g>
            <path
              d="M12 56 C12 22 14 14 26 14 C38 14 40 28 40 46 C40 54 48 56 54 56"
              fill="none"
              stroke="#0F172A"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M12 56 C12 22 14 14 26 14 C38 14 40 28 40 46 C40 54 48 56 54 56"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Scarf/Collar */}
            <rect x="13" y="29" width="22" height="7" rx="3.5" fill="#F43F5E" stroke="#0F172A" strokeWidth="2" />
            {/* Eyes */}
            <circle cx="22" cy="18" r="2.2" fill="#0F172A" />
            <circle cx="31" cy="18" r="2.2" fill="#0F172A" />
            {/* Mouth */}
            {isSplashed ? (
              <circle cx="26.5" cy="24" r="3" fill="#0F172A" />
            ) : (
              <path d="M23 24 Q26.5 27 30 24" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
            )}
            <text
              x="26"
              y="-2"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#0F172A"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {p1Name.slice(0, 8)}
            </text>
          </g>

          {/* Player 2 Worm */}
          <g transform="translate(66, 2)">
            <path
              d="M44 54 C44 20 42 12 30 12 C18 12 16 26 16 44 C16 52 8 54 2 54"
              fill="none"
              stroke="#0F172A"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M44 54 C44 20 42 12 30 12 C18 12 16 26 16 44 C16 52 8 54 2 54"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Scarf/Collar */}
            <rect x="19" y="27" width="22" height="7" rx="3.5" fill="#0D9488" stroke="#0F172A" strokeWidth="2" />
            {/* Eyes */}
            <circle cx="25" cy="16" r="2.2" fill="#0F172A" />
            <circle cx="34" cy="16" r="2.2" fill="#0F172A" />
            {isSplashed ? (
              <circle cx="29.5" cy="22" r="3" fill="#0F172A" />
            ) : (
              <path d="M26 22 Q29.5 25 33 22" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
            )}
            <text
              x="30"
              y="-4"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#0F172A"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {p2Name.slice(0, 8)}
            </text>
          </g>
        </g>

        {/* EVIL FISH IN A WHEELCHAIR */}
        <g className="animate-fish-bob">
          <g transform="translate(216, 76)">
            {/* Dorsal Fin Spikes */}
            <path
              d="M68 18 L82 6 L78 24 L94 16 L84 34 L98 34 L84 48"
              fill="#38BDF8"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />

            {/* Wheelchair Backrest */}
            <rect x="14" y="42" width="12" height="54" rx="4" fill="#475569" stroke="#0F172A" strokeWidth="2.8" />

            {/* Fish Body */}
            <ellipse cx="52" cy="54" rx="38" ry="42" fill="#7DD3FC" stroke="#0F172A" strokeWidth="3.2" />

            {/* Belly Stripes */}
            <path d="M35 72 Q52 76 69 72" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M38 82 Q52 86 66 82" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Angry Eyes */}
            <circle cx="36" cy="36" r="9.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.6" />
            <circle cx="38" cy="37" r="3.4" fill="#0F172A" />
            <circle cx="68" cy="36" r="9.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.6" />
            <circle cx="66" cy="37" r="3.4" fill="#0F172A" />

            {/* Evil Eyebrows */}
            <path d="M25 24 L44 30" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M79 24 L60 30" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />

            {/* Big Round Fish Mouth */}
            {isVictory ? (
              <path d="M40 56 Q52 46 64 56 Q52 60 40 56 Z" fill="#0F172A" />
            ) : (
              <ellipse cx="52" cy="54" rx="11" ry="13" fill="#FCA5A5" stroke="#0F172A" strokeWidth="2.8" />
            )}
            {!isVictory && <ellipse cx="52" cy="55" rx="6" ry="8" fill="#7F1D1D" />}

            {/* Wheelchair Side Wheel (iconic big wheel + spokes) */}
            <circle cx="48" cy="90" r="22" fill="#E2E8F0" stroke="#0F172A" strokeWidth="3.2" />
            <circle cx="48" cy="90" r="15" fill="none" stroke="#64748B" strokeWidth="2" />
            <line x1="48" y1="69" x2="48" y2="111" stroke="#0F172A" strokeWidth="2" />
            <line x1="27" y1="90" x2="69" y2="90" stroke="#0F172A" strokeWidth="2" />
            <circle cx="48" cy="90" r="5" fill="#0F172A" />

            {/* Fish Arm / Fin Holding Fishing Rod */}
            <path
              d="M84 56 C96 52 102 60 92 68"
              fill="#38BDF8"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* FISHING ROD (curves from Fish's fin up to rodTipX, rodTipY) */}
          <path
            d={`M 308 138 Q 354 34 ${rodTipX} ${rodTipY}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d={`M 308 138 Q 354 34 ${rodTipX} ${rodTipY}`}
            fill="none"
            stroke="#92400E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Reel */}
          <circle cx="314" cy="126" r="7" fill="#FBBF24" stroke="#0F172A" strokeWidth="2.4" />
        </g>

        {/* FISHING LINE + WENDY THE WORM (Smoothly Animated Vertical Drop!) */}
        <g>
          {/* Dynamic Line from rodTip to Wendy */}
          <motion.line
            x1={rodTipX}
            y1={rodTipY}
            x2={rodTipX}
            animate={{ y2: wormY + 8 }}
            transition={{ type: 'spring', stiffness: 170, damping: 14, mass: 1.1 }}
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeDasharray="0"
          />

          {/* Wendy Group */}
          <motion.g
            initial={false}
            animate={{ y: wormY }}
            transition={{ type: 'spring', stiffness: 165, damping: 13, mass: 1.15 }}
          >
            <g transform={`translate(${rodTipX}, 0)`}>
              <g className="animate-worm-sway">
                {/* Harness Ring */}
                <circle cx="0" cy="8" r="5" fill="#FBBF24" stroke="#0F172A" strokeWidth="2.2" />

                {/* Wendy's Curved Pink Worm Body */}
                <path
                  d="M0 14 C-14 26 -14 44 0 54 C10 60 18 52 14 42"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                <path
                  d="M0 14 C-14 26 -14 44 0 54 C10 60 18 52 14 42"
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="16"
                  strokeLinecap="round"
                />

                {/* Wendy's Signature Collar */}
                <rect
                  x="-11"
                  y="24"
                  width="22"
                  height="6"
                  rx="3"
                  fill="#FDE047"
                  stroke="#0F172A"
                  strokeWidth="2"
                />

                {/* Wendy's Iconic Bob Haircut */}
                <path
                  d="M-15 16 C-16 2 -6 -2 0 4 C6 -2 16 2 15 16 C10 12 4 10 0 12 C-4 10 -10 12 -15 16 Z"
                  fill="#78350F"
                  stroke="#0F172A"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* Wendy's Face (changes with danger level!) */}
                {isDanger || isSplashed ? (
                  <>
                    {/* Panicked wide eyes */}
                    <circle cx="-5" cy="16" r="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                    <circle cx="-5" cy="16" r="1.2" fill="#0F172A" />
                    <circle cx="5" cy="16" r="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                    <circle cx="5" cy="16" r="1.2" fill="#0F172A" />
                    {/* Screaming O mouth */}
                    <ellipse cx="0" cy="21" rx="3.2" ry="3.8" fill="#0F172A" />
                  </>
                ) : isVictory ? (
                  <>
                    {/* Happy arched eyes */}
                    <path d="M-7 16 Q-4.5 13 -2 16" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
                    <path d="M2 16 Q4.5 13 7 16" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
                    {/* Big smile */}
                    <path d="M-4 20 Q0 24 4 20" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    {/* Normal/nervous eyes */}
                    <circle cx="-4.5" cy="16" r="2" fill="#0F172A" />
                    <circle cx="4.5" cy="16" r="2" fill="#0F172A" />
                    {clampedStage === 1 ? (
                      <path d="M-3.5 22 Q0 20 3.5 22" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
                    ) : (
                      <path d="M-3.5 20 Q0 23 3.5 20" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
                    )}
                  </>
                )}

                {/* Sweat droplets at Danger Stage 2 */}
                {isDanger && (
                  <g fill="#38BDF8" stroke="#0F172A" strokeWidth="1.2">
                    <path d="M-17 12 Q-21 17 -17 20 Q-13 17 -17 12 Z" />
                    <path d="M18 14 Q22 19 18 22 Q14 19 18 14 Z" />
                  </g>
                )}
              </g>
            </g>
          </motion.g>
        </g>

        {/* Hungry Baby Fish Silhouettes peeking up when Wendy is at Stage 2 or 3 */}
        {(isDanger || isSplashed) && (
          <g transform={`translate(${rodTipX}, 268)`}>
            <g transform="translate(-38, 0)">
              <ellipse cx="0" cy="0" rx="14" ry="9" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
              <polygon points="-12,0 -22,-6 -22,6" fill="#FB923C" stroke="#0F172A" strokeWidth="2" />
              <circle cx="6" cy="-2" r="2" fill="#0F172A" />
            </g>
            <g transform="translate(36, 4) scale(-1, 1)">
              <ellipse cx="0" cy="0" rx="14" ry="9" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
              <polygon points="-12,0 -22,-6 -22,6" fill="#FB923C" stroke="#0F172A" strokeWidth="2" />
              <circle cx="6" cy="-2" r="2" fill="#0F172A" />
            </g>
          </g>
        )}

        {/* Splash Droplets when Wendy falls in! */}
        {isSplashed && (
          <g transform={`translate(${rodTipX}, 235)`}>
            <motion.g
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.1, opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <path
                d="M-36 10 Q-44 -14 -26 -24 Q-20 -4 -14 8"
                fill="#E0F2FE"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M36 10 Q44 -14 26 -24 Q20 -4 14 8"
                fill="#E0F2FE"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="-48" cy="-12" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <circle cx="48" cy="-14" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <circle cx="0" cy="-26" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            </motion.g>
          </g>
        )}

        {/* Front Animated Water Waves */}
        <g className="animate-wave-fast">
          <path
            d="M-40 246 Q25 232 90 246 T220 246 T350 246 T480 246 T610 246 T720 246 L720 330 L-40 330 Z"
            fill="url(#waterGrad)"
            stroke="#0F172A"
            strokeWidth="3"
          />
        </g>

        {/* Rising Water Bubbles */}
        <g fill="#E0F2FE" opacity="0.8">
          <circle cx="390" cy="285" r="4" className="animate-bubble" />
          <circle cx="445" cy="292" r="5.5" className="animate-bubble" style={{ animationDelay: '0.7s' }} />
          <circle cx="490" cy="280" r="3.5" className="animate-bubble" style={{ animationDelay: '1.3s' }} />
        </g>

        {/* Victory Sparkles */}
        {isVictory && (
          <g>
            {[
              { x: 375, y: 74, c: '#FDE047' },
              { x: 486, y: 82, c: '#34D399' },
              { x: 392, y: 128, c: '#FB7185' },
              { x: 472, y: 130, c: '#38BDF8' },
            ].map((sp, i) => (
              <motion.polygon
                key={i}
                points={`${sp.x},${sp.y - 10} ${sp.x + 3},${sp.y - 3} ${sp.x + 10},${sp.y} ${sp.x + 3},${sp.y + 3} ${sp.x},${sp.y + 10} ${sp.x - 3},${sp.y + 3} ${sp.x - 10},${sp.y} ${sp.x - 3},${sp.y - 3}`}
                fill={sp.c}
                stroke="#0F172A"
                strokeWidth="1.5"
                animate={{ scale: [0.85, 1.25, 0.85], rotate: [0, 20, 0] }}
                transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.25 }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
