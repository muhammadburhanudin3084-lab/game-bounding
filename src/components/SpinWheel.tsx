import { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { Participant, WHEEL_PALETTE } from '../data/questions';
import { soundEngine } from '../utils/sound';

interface SpinWheelProps {
  participants: Participant[];
  isSpinning: boolean;
  disabled: boolean;
  onSpinStart: () => void;
  onSpinEnd: (winner: Participant) => void;
}

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInDegrees: number
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function truncateLabel(name: string, maxLen: number): string {
  const trimmed = name.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

export function SpinWheel({
  participants,
  isSpinning,
  disabled,
  onSpinStart,
  onSpinEnd,
}: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [pointerKick, setPointerKick] = useState(0);
  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const kickTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (kickTimeoutRef.current !== null)
        window.clearTimeout(kickTimeoutRef.current);
    };
  }, []);

  const count = participants.length;
  const sliceAngle = count > 0 ? 360 / count : 360;

  const triggerSpin = () => {
    if (isSpinning || disabled || count === 0) return;

    onSpinStart();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const targetIndex = Math.floor(Math.random() * count);
    const winner = participants[targetIndex];

    if (prefersReducedMotion || count === 1) {
      const quickDuration = prefersReducedMotion ? 120 : 1400;
      const startRot = rotationRef.current;
      const extraSpins = prefersReducedMotion ? 0 : 360 * 3;
      const targetRot = startRot + extraSpins + (count === 1 ? 0 : 180);
      const startTime = performance.now();

      const animateSimple = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / quickDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startRot + (targetRot - startRot) * eased;
        rotationRef.current = current;
        setRotation(current);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animateSimple);
        } else {
          soundEngine.playLand();
          onSpinEnd(winner);
        }
      };

      rafRef.current = requestAnimationFrame(animateSimple);
      return;
    }

    const offsetInSlice = (0.18 + Math.random() * 0.64) * sliceAngle;
    const targetPointerWheelAngle = targetIndex * sliceAngle + offsetInSlice;
    const desiredMod = (360 - targetPointerWheelAngle + 360) % 360;

    const currentRot = rotationRef.current;
    const currentMod = ((currentRot % 360) + 360) % 360;
    let deltaToDesired = (desiredMod - currentMod + 360) % 360;
    if (deltaToDesired < 30) {
      deltaToDesired += 360;
    }

    const extraFullTurns = (5 + Math.floor(Math.random() * 2)) * 360;
    const totalDelta = extraFullTurns + deltaToDesired;

    const duration = 3600;
    const startTime = performance.now();
    let lastSliceIndex =
      Math.floor((((360 - currentMod) + 360) % 360) / sliceAngle) % count;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const nextRotation = currentRot + totalDelta * eased;

      rotationRef.current = nextRotation;
      setRotation(nextRotation);

      const mod = ((nextRotation % 360) + 360) % 360;
      const pointerAngle = (360 - mod + 360) % 360;
      const currentSliceIndex = Math.floor(pointerAngle / sliceAngle) % count;

      if (currentSliceIndex !== lastSliceIndex) {
        lastSliceIndex = currentSliceIndex;
        const speedRatio = Math.max(0.75, 1.15 - progress * 0.4);
        soundEngine.playTick(speedRatio);
        setPointerKick(-16);
        if (kickTimeoutRef.current !== null)
          window.clearTimeout(kickTimeoutRef.current);
        kickTimeoutRef.current = window.setTimeout(
          () => setPointerKick(0),
          65
        );
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setPointerKick(0);
        soundEngine.playLand();
        onSpinEnd(winner);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = 204;
  const pegRadius = 194;
  const labelRadius = count <= 4 ? 112 : count <= 8 ? 124 : 132;
  const fontSize = count <= 4 ? 16 : count <= 8 ? 14 : 11.5;
  const maxChars = count <= 4 ? 16 : count <= 8 ? 13 : 11;

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="relative w-full max-w-[440px] aspect-square select-none">
        {/* Top Mechanical Pointer */}
        <div
          className="absolute left-1/2 -top-2 z-20 -translate-x-1/2 pointer-events-none"
          style={{
            transform: `rotate(${pointerKick}deg)`,
            transformOrigin: '50% 10px',
            transition: 'transform 65ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          aria-hidden="true"
        >
          <svg width="38" height="46" viewBox="0 0 38 46" fill="none">
            <path
              d="M19 43L4 12C2.5 8.5 5 4 9 4H29C33 4 35.5 8.5 34 12L19 43Z"
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle cx="19" cy="12" r="4.5" fill="#FBBF24" />
          </svg>
        </div>

        {/* Wheel SVG */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full drop-shadow-[0_16px_32px_rgba(15,23,42,0.16)]"
          role="img"
          aria-label={`Roda spin berisi ${count} peserta`}
        >
          {/* Modern Midnight Arcade Bezel */}
          <circle cx={cx} cy={cy} r={outerRadius + 11} fill="#0F172A" />
          <circle cx={cx} cy={cy} r={outerRadius + 4} fill="#1E293B" />

          <g
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: `${cx}px ${cy}px`,
            }}
          >
            {count === 1 ? (
              <g>
                <circle
                  cx={cx}
                  cy={cy}
                  r={outerRadius}
                  fill={
                    WHEEL_PALETTE[
                      (participants[0].id - 1) % WHEEL_PALETTE.length
                    ]
                  }
                />
                <text
                  x={cx}
                  y={cy - 72}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#FFFFFF"
                  fontSize={18}
                  fontWeight={700}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {truncateLabel(participants[0].name, 18)}
                </text>
              </g>
            ) : (
              participants.map((participant, index) => {
                const startAngle = index * sliceAngle;
                const endAngle = (index + 1) * sliceAngle;
                const midAngle = startAngle + sliceAngle / 2;
                const color =
                  WHEEL_PALETTE[(participant.id - 1) % WHEEL_PALETTE.length];
                const textPos = polarToCartesian(cx, cy, labelRadius, midAngle);
                const textRotation = midAngle - 90;

                return (
                  <g key={participant.id}>
                    <path
                      d={describeSlice(cx, cy, outerRadius, startAngle, endAngle)}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                    />
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      fill="#FFFFFF"
                      fontSize={fontSize}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
                      style={{
                        fontFamily: 'var(--font-sans)',
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {truncateLabel(participant.name, maxChars)}
                    </text>
                  </g>
                );
              })
            )}

            {/* Golden Arcade Rim Pegs */}
            {count > 1 &&
              participants.map((participant, index) => {
                const pegPos = polarToCartesian(
                  cx,
                  cy,
                  pegRadius,
                  index * sliceAngle
                );
                return (
                  <circle
                    key={`peg-${participant.id}`}
                    cx={pegPos.x}
                    cy={pegPos.y}
                    r={4}
                    fill="#FBBF24"
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                );
              })}
          </g>
        </svg>

        {/* Center Hub Spin Trigger */}
        <button
          type="button"
          onClick={triggerSpin}
          disabled={isSpinning || disabled || count === 0}
          aria-label="Putar roda undian"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-20 h-20 rounded-full bg-white text-slate-900 border-4 border-slate-900 shadow-lg flex flex-col items-center justify-center font-display font-extrabold text-xs tracking-wide hover:bg-amber-50 active:scale-95 transition-transform duration-150 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/40 cursor-pointer"
        >
          <RotateCw
            className={`w-5 h-5 mb-0.5 ${isSpinning ? 'animate-spin text-rose-500' : 'text-indigo-600'}`}
          />
          <span>{isSpinning ? 'SPIN...' : 'PUTAR'}</span>
        </button>
      </div>

      {/* Tactile Game-Show Spin Button */}
      <div className="flex items-center gap-3 w-full max-w-[440px]">
        <button
          type="button"
          onClick={triggerSpin}
          disabled={isSpinning || disabled || count === 0}
          className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-indigo-600 text-white font-display font-bold text-base border-b-4 border-indigo-800 hover:bg-indigo-500 active:border-b-0 active:translate-y-1 transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 whitespace-nowrap cursor-pointer"
        >
          <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>
            {isSpinning
              ? 'Mengundi Peserta...'
              : disabled
                ? 'Pilih Jawaban Terlebih Dahulu'
                : 'Putar Roda Undian'}
          </span>
        </button>
      </div>
    </div>
  );
}
