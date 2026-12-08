import { useState } from 'react';
import { ArrowLeft, Check, Copy, RotateCcw } from 'lucide-react';
import {
  Participant,
  QuestionItem,
  RoundRecord,
  WHEEL_PALETTE,
} from '../data/questions';

interface SummaryViewProps {
  participants: Participant[];
  questionDeck: QuestionItem[];
  records: RoundRecord[];
  isComplete: boolean;
  onBackToGame: () => void;
  onPlayAgain: () => void;
}

export function SummaryView({
  participants,
  questionDeck,
  records,
  isComplete,
  onBackToGame,
  onPlayAgain,
}: SummaryViewProps) {
  const [copied, setCopied] = useState(false);

  const countA = records.filter((r) => r.choice === 'A').length;
  const countB = records.filter((r) => r.choice === 'B').length;
  const pctA =
    records.length > 0 ? Math.round((countA / records.length) * 100) : 0;
  const pctB = records.length > 0 ? 100 - pctA : 0;

  const handleCopySummary = async () => {
    const lines = [
      'REKAP THIS OR THAT (14 PUTARAN)',
      '',
      ...records.map((rec) => {
        const person = participants.find((p) => p.id === rec.participantId);
        const q = questionDeck.find((item) => item.id === rec.questionId);
        if (!person || !q) return '';
        const answer = rec.choice === 'A' ? q.optionA : q.optionB;
        return `${String(rec.roundNumber).padStart(2, '0')}. ${person.name} — ${q.prompt} -> ${answer}`;
      }),
      '',
      `Persentase: THIS (A) ${pctA}% (${countA}) vs THAT (B) ${pctB}% (${countB})`,
    ];

    try {
      await navigator.clipboard.writeText(lines.filter(Boolean).join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 tabular-nums">
            <span>
              {isComplete ? 'Semua 14 Putaran Selesai' : 'Rekap Sementara'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{records.length} / 14 Terjawab</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 text-balance">
            Rekap Presentasi &amp; Hasil Tim
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!isComplete && (
            <button
              type="button"
              onClick={onBackToGame}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Roda</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySummary}
            disabled={records.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Ringkasan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>

      {/* Visual Percentage Split Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between text-sm font-bold tabular-nums">
          <span className="text-rose-600">
            Kubu THIS (A): {pctA}% ({countA})
          </span>
          <span className="text-indigo-600">
            Kubu THAT (B): {pctB}% ({countB})
          </span>
        </div>
        <div className="w-full h-4 rounded-full bg-slate-100 overflow-hidden flex">
          <div
            className="h-full bg-rose-500 transition-all duration-300"
            style={{ width: `${pctA}%` }}
          />
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${pctB}%` }}
          />
        </div>
      </div>

      {/* 14-Question Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {questionDeck.map((question, index) => {
          const rec = records.find((r) => r.questionId === question.id);
          const person = rec
            ? participants.find((p) => p.id === rec.participantId)
            : null;
          const swatchColor = person
            ? WHEEL_PALETTE[(person.id - 1) % WHEEL_PALETTE.length]
            : '#CBD5E1';

          return (
            <div
              key={question.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                  <span>
                    #{String(index + 1).padStart(2, '0')} · {question.topic}
                  </span>
                  {rec ? (
                    <span
                      className={`font-semibold ${
                        rec.choice === 'A' ? 'text-rose-600' : 'text-indigo-600'
                      }`}
                    >
                      {rec.choice === 'A' ? 'THIS' : 'THAT'}
                    </span>
                  ) : (
                    <span className="text-slate-400">Belum diundi</span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  {question.prompt}
                </h3>
              </div>

              {rec && person ? (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: swatchColor }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {person.name}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      rec.choice === 'A' ? 'text-rose-600' : 'text-indigo-600'
                    }`}
                  >
                    {rec.choice === 'A' ? question.optionA : question.optionB}
                  </span>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-400">
                  {question.optionA} atau {question.optionB}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
