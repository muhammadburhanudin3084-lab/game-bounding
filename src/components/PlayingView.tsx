import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  Participant,
  QuestionItem,
  RoundRecord,
  WHEEL_PALETTE,
} from '../data/questions';
import { SpinWheel } from './SpinWheel';
import { soundEngine } from '../utils/sound';

interface PlayingViewProps {
  participants: Participant[];
  questionDeck: QuestionItem[];
  records: RoundRecord[];
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (record: RoundRecord) => void;
  onViewSummary: () => void;
}

export function PlayingView({
  participants,
  questionDeck,
  records,
  muted,
  onToggleMute,
  onRecordAnswer,
  onViewSummary,
}: PlayingViewProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedParticipant, setSelectedParticipant] =
    useState<Participant | null>(null);
  const [pendingChoice, setPendingChoice] = useState<'A' | 'B' | null>(null);

  const currentRoundIndex = records.length;
  const totalRounds = questionDeck.length;
  const currentQuestion = questionDeck[currentRoundIndex];

  const answeredParticipantIds = new Set(records.map((r) => r.participantId));
  const remainingParticipants = participants.filter(
    (p) => !answeredParticipantIds.has(p.id)
  );

  const handleSpinStart = () => {
    setIsSpinning(true);
    setSelectedParticipant(null);
    setPendingChoice(null);
  };

  const handleSpinEnd = (winner: Participant) => {
    setIsSpinning(false);
    setSelectedParticipant(winner);
  };

  const handlePickChoice = (choice: 'A' | 'B') => {
    if (!selectedParticipant || isSpinning) return;
    soundEngine.playChoice(choice);
    setPendingChoice(choice);
  };

  const handleConfirmRound = () => {
    if (!selectedParticipant || !pendingChoice || !currentQuestion) return;

    if (currentRoundIndex + 1 >= totalRounds) {
      soundEngine.playComplete();
    }

    onRecordAnswer({
      roundNumber: currentRoundIndex + 1,
      questionId: currentQuestion.id,
      participantId: selectedParticipant.id,
      choice: pendingChoice,
    });

    setSelectedParticipant(null);
    setPendingChoice(null);
  };

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Minimal Presentation Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-slate-600 tabular-nums">
          <span className="font-display font-bold text-slate-900">
            Putaran {currentRoundIndex + 1} / {totalRounds}
          </span>
          <span aria-hidden="true">·</span>
          <span>Tersisa {remainingParticipants.length} peserta</span>
          <span aria-hidden="true">·</span>
          <span className="text-indigo-600 font-semibold">
            {selectedParticipant
              ? 'Langkah 2: Jawab Pertanyaan'
              : 'Langkah 1: Putar Roda'}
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
            onClick={onViewSummary}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>Rekap ({records.length})</span>
          </button>
        </div>
      </div>

      {/* Phase 1: Spin First (Question hidden until wheel lands!) */}
      {!selectedParticipant ? (
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center gap-6 shadow-xs">
          <div className="text-center space-y-1.5">
            <p className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
              Putaran #{String(currentRoundIndex + 1).padStart(2, '0')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
              {isSpinning
                ? 'Mengundi Penjawab…'
                : 'Putar Roda Terlebih Dahulu'}
            </h2>
            <p className="text-sm text-slate-500">
              Pertanyaan akan langsung muncul setelah peserta terpilih.
            </p>
          </div>

          <SpinWheel
            participants={remainingParticipants}
            isSpinning={isSpinning}
            disabled={false}
            onSpinStart={handleSpinStart}
            onSpinEnd={handleSpinEnd}
          />
        </div>
      ) : (
        /* Phase 2: Participant Landed -> Reveal Question & Tactile THIS/THAT Cards */
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-3xl p-7 sm:p-10 space-y-8 shadow-xs"
        >
          {/* Selected Participant Banner */}
          <div className="rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-4 h-4 rounded-sm shrink-0"
                style={{
                  backgroundColor:
                    WHEEL_PALETTE[
                      (selectedParticipant.id - 1) % WHEEL_PALETTE.length
                    ],
                }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-amber-300">
                  Giliran Menjawab
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white truncate">
                  {selectedParticipant.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedParticipant(null);
                setPendingChoice(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Putar Ulang</span>
            </button>
          </div>

          {/* Revealed Question */}
          <div className="space-y-3 text-center py-2">
            <p className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
              Pertanyaan #{String(currentQuestion.id).padStart(2, '0')} ·{' '}
              {currentQuestion.topic}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 text-balance leading-[1.15]">
              {currentQuestion.prompt}
            </h2>
          </div>

          {/* Vibrant Tactile Choice Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handlePickChoice('A')}
              className={`text-left p-6 rounded-2xl border-2 border-b-4 min-h-[128px] flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                pendingChoice === 'A'
                  ? 'border-rose-500 border-b-rose-700 bg-rose-500 text-white shadow-md -translate-y-0.5'
                  : 'border-rose-200 border-b-rose-300 bg-rose-50/60 text-slate-900 hover:border-rose-400 hover:bg-rose-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-bold ${
                    pendingChoice === 'A' ? 'text-rose-100' : 'text-rose-600'
                  }`}
                >
                  THIS · Pilihan A
                </span>
                {pendingChoice === 'A' && (
                  <Check className="w-5 h-5 text-white" />
                )}
              </div>
              <p className="font-display text-2xl font-bold leading-snug mt-2">
                {currentQuestion.optionA}
              </p>
            </button>

            <button
              type="button"
              onClick={() => handlePickChoice('B')}
              className={`text-left p-6 rounded-2xl border-2 border-b-4 min-h-[128px] flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                pendingChoice === 'B'
                  ? 'border-indigo-600 border-b-indigo-800 bg-indigo-600 text-white shadow-md -translate-y-0.5'
                  : 'border-indigo-200 border-b-indigo-300 bg-indigo-50/60 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-bold ${
                    pendingChoice === 'B' ? 'text-indigo-100' : 'text-indigo-600'
                  }`}
                >
                  THAT · Pilihan B
                </span>
                {pendingChoice === 'B' && (
                  <Check className="w-5 h-5 text-white" />
                )}
              </div>
              <p className="font-display text-2xl font-bold leading-snug mt-2">
                {currentQuestion.optionB}
              </p>
            </button>
          </div>

          <button
            type="button"
            disabled={!pendingChoice}
            onClick={handleConfirmRound}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-900 text-white font-display font-bold text-base border-b-4 border-slate-950 hover:bg-slate-800 active:border-b-0 active:translate-y-1 transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <span>
              {currentRoundIndex + 1 >= totalRounds
                ? 'Selesai & Lihat Rekap'
                : 'Simpan & Lanjut Spin Berikutnya'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
