import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Participant, WHEEL_PALETTE } from '../data/questions';
import { SpinWheel } from './SpinWheel';
import { soundEngine } from '../utils/sound';

interface BarangMewakilimuViewProps {
  participants: Participant[];
  completedIds: number[];
  muted: boolean;
  onToggleMute: () => void;
  onMarkCompleted: (participantId: number) => void;
  onResetGame: () => void;
}

const BURST_PARTICLES = [
  { x: -130, y: -90, color: '#FF4D6D', rotate: -25 },
  { x: 135, y: -85, color: '#4361EE', rotate: 30 },
  { x: -150, y: 20, color: '#F59E0B', rotate: 45 },
  { x: 150, y: 25, color: '#10B981', rotate: -40 },
  { x: -95, y: -135, color: '#06B6D4', rotate: 15 },
  { x: 100, y: -130, color: '#8B5CF6', rotate: -20 },
  { x: -115, y: 100, color: '#FB5607', rotate: 35 },
  { x: 120, y: 95, color: '#EC4899', rotate: -30 },
];

export function BarangMewakilimuView({
  participants,
  completedIds,
  muted,
  onToggleMute,
  onMarkCompleted,
  onResetGame,
}: BarangMewakilimuViewProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [surpriseWinner, setSurpriseWinner] = useState<Participant | null>(
    null
  );

  const completedSet = new Set(completedIds);
  const remainingParticipants = participants.filter(
    (p) => !completedSet.has(p.id)
  );
  const isAllDone = remainingParticipants.length === 0;

  const handleSpinStart = () => {
    setIsSpinning(true);
    setSurpriseWinner(null);
  };

  const handleSpinEnd = (winner: Participant) => {
    setIsSpinning(false);
    soundEngine.playComplete();
    setSurpriseWinner(winner);
  };

  const handleContinueNext = () => {
    if (!surpriseWinner) return;
    const finishedId = surpriseWinner.id;
    setSurpriseWinner(null);
    onMarkCompleted(finishedId);
  };

  const winnerColor = surpriseWinner
    ? WHEEL_PALETTE[(surpriseWinner.id - 1) % WHEEL_PALETTE.length]
    : '#4361EE';

  return (
    <div className="space-y-6">
      {/* Minimal Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600 tabular-nums">
          <span className="font-display font-bold text-slate-900">
            Barang yang Mewakilimu
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tersisa {remainingParticipants.length} dari {participants.length}{' '}
            peserta
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Suara Mati</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-indigo-600" />
                <span>Suara Aktif</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSurpriseWinner(null);
              onResetGame();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Spin</span>
          </button>
        </div>
      </div>

      {/* Spin-Only Center Stage */}
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center shadow-sm">
        {isAllDone ? (
          <div className="py-12 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-amber-300 flex items-center justify-center mx-auto shadow-md">
              <Gift className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-extrabold text-slate-900">
                Semua 14 Peserta Sudah Terpilih!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Seluruh anggota tim telah mendapatkan gilirannya untuk berbagi
                barang yang paling mewakili diri mereka.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetGame}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 text-white text-sm font-bold border-b-4 border-indigo-800 hover:bg-indigo-500 active:border-b-0 active:translate-y-1 transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Putar Ulang Semua (14 Peserta)</span>
            </button>
          </div>
        ) : (
          <SpinWheel
            participants={remainingParticipants}
            isSpinning={isSpinning}
            disabled={surpriseWinner !== null}
            onSpinStart={handleSpinStart}
            onSpinEnd={handleSpinEnd}
          />
        )}
      </div>

      {/* Energetic Surprise Reveal Overlay */}
      <AnimatePresence>
        {surpriseWinner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Kejutan Peserta Terpilih"
          >
            <div className="relative w-full max-w-lg flex items-center justify-center">
              {/* Geometric Confetti Burst */}
              {BURST_PARTICLES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.5, rotate: 0 }}
                  animate={{
                    opacity: [1, 1, 0],
                    x: p.x * 1.6,
                    y: p.y * 1.6,
                    scale: [0.6, 1.15, 0.9],
                    rotate: p.rotate * 3,
                  }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="pointer-events-none absolute w-3.5 h-3.5 rounded-xs"
                  style={{ backgroundColor: p.color }}
                  aria-hidden="true"
                />
              ))}

              <motion.div
                initial={{ opacity: 0, scale: 0.78, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 8 }}
                transition={{ type: 'spring', stiffness: 340, damping: 20 }}
                className="w-full bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center shadow-2xl space-y-6 relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-2.5"
                  style={{ backgroundColor: winnerColor }}
                />

                <div className="pt-2 space-y-4">
                  <div
                    className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white shadow-md"
                    style={{ backgroundColor: winnerColor }}
                  >
                    <Gift className="w-8 h-8" />
                  </div>

                  <p className="font-mono text-xs font-semibold text-rose-600">
                    Kejutan · Giliran Kamu
                  </p>

                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight text-balance">
                    {surpriseWinner.name}
                  </h2>

                  <p className="text-base text-slate-600 max-w-sm mx-auto leading-relaxed">
                    Tunjukkan atau ceritakan{' '}
                    <span className="font-semibold text-slate-900">
                      satu barang yang paling mewakilimu
                    </span>{' '}
                    kepada tim!
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleContinueNext}
                    className="w-full px-6 py-4 rounded-2xl bg-indigo-600 text-white font-display font-bold text-base border-b-4 border-indigo-800 hover:bg-indigo-500 active:border-b-0 active:translate-y-1 transition-all cursor-pointer whitespace-nowrap"
                  >
                    {remainingParticipants.length <= 1
                      ? 'Selesai Putaran Terakhir'
                      : 'Lanjut Spin Berikutnya'}
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
