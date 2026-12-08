import { useState } from 'react';
import {
  Play,
  RotateCcw,
  ClipboardList,
  Shuffle,
  ListOrdered,
} from 'lucide-react';
import {
  DEFAULT_PARTICIPANTS,
  Participant,
  QuestionOrderMode,
  WHEEL_PALETTE,
} from '../data/questions';

interface SetupViewProps {
  participants: Participant[];
  orderMode: QuestionOrderMode;
  onUpdateParticipant: (id: number, name: string) => void;
  onBulkUpdateParticipants: (names: string[]) => void;
  onResetParticipants: () => void;
  onChangeOrderMode: (mode: QuestionOrderMode) => void;
  onStartGame: () => void;
}

export function SetupView({
  participants,
  orderMode,
  onUpdateParticipant,
  onBulkUpdateParticipants,
  onResetParticipants,
  onChangeOrderMode,
  onStartGame,
}: SetupViewProps) {
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const handleApplyBulk = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    const merged = DEFAULT_PARTICIPANTS.map((def, idx) =>
      lines[idx] ? lines[idx] : participants[idx]?.name || def.name
    );
    onBulkUpdateParticipants(merged);
    setBulkText('');
    setShowBulkPaste(false);
  };

  const filledCount = participants.filter((p) => p.name.trim().length > 0).length;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left Intro & Game Controls */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <span>Team Bonding Arena</span>
            <span aria-hidden="true">·</span>
            <span>14 Peserta</span>
            <span aria-hidden="true">·</span>
            <span>14 Pernyataan</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 text-balance leading-[1.1]">
            Putar Roda Undian &amp; Seru-Seruan Bareng Tim
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-prose">
            Atur 14 nama anggota tim untuk langsung dimainkan di game{' '}
            <span className="font-semibold text-slate-900">This or That</span>{' '}
            dan{' '}
            <span className="font-semibold text-slate-900">
              Barang yang Mewakilimu
            </span>
            .
          </p>
        </div>

        {/* Rules Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Cara Bermain
          </h2>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-indigo-600 pt-0.5 tabular-nums">
                01.
              </span>
              <span>
                Isi 14 nama peserta di panel kanan (atau pakai nama bawaan).
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-rose-500 pt-0.5 tabular-nums">
                02.
              </span>
              <span>
                Putar roda lebih dulu di tiap putaran—pertanyaan muncul setelah
                peserta terpilih.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-emerald-600 pt-0.5 tabular-nums">
                03.
              </span>
              <span>
                Catat pilihan tim (This atau That) lalu lihat rekap persentase di
                akhir putaran ke-14.
              </span>
            </li>
          </ol>
        </div>

        {/* Question Order Selector */}
        <div className="space-y-2.5">
          <label className="block text-sm font-semibold text-slate-900">
            Urutan 14 Pertanyaan
          </label>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onChangeOrderMode('sequential')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                orderMode === 'sequential'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ListOrdered className="w-4 h-4" />
              <span>Urut 1–14</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeOrderMode('shuffled')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                orderMode === 'shuffled'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shuffle className="w-4 h-4" />
              <span>Acak Pertanyaan</span>
            </button>
          </div>
        </div>

        {/* Tactile Start Game CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onStartGame}
            disabled={filledCount < 14}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-display font-bold text-base border-b-4 border-indigo-800 hover:bg-indigo-500 active:border-b-0 active:translate-y-1 transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Permainan</span>
          </button>
          {filledCount < 14 && (
            <p className="mt-2 text-xs text-rose-600 font-medium">
              Pastikan semua 14 kolom nama peserta terisi sebelum memulai.
            </p>
          )}
        </div>
      </div>

      {/* Right 14 Participants Roster Editor */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Daftar 14 Peserta Roda Spin
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {filledCount} dari 14 slot nama siap diundi
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBulkPaste((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-indigo-600" />
              <span>{showBulkPaste ? 'Tutup Tempel' : 'Tempel Daftar'}</span>
            </button>
            <button
              type="button"
              onClick={onResetParticipants}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Nama</span>
            </button>
          </div>
        </div>

        {showBulkPaste && (
          <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <label
              htmlFor="bulk-names-textarea"
              className="block text-xs font-semibold text-slate-800"
            >
              Tempel hingga 14 nama (pisahkan dengan baris baru / Enter):
            </label>
            <textarea
              id="bulk-names-textarea"
              rows={5}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Andi\nBudi\nCitra\nDewi\n...'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkPaste(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApplyBulk}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                Terapkan ke Roda
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {participants.map((person, index) => {
            const swatchColor = WHEEL_PALETTE[index % WHEEL_PALETTE.length];
            return (
              <div key={person.id} className="relative flex items-center">
                <span
                  className="absolute left-3 w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: swatchColor }}
                  aria-hidden="true"
                />
                <span className="absolute left-7 font-mono text-xs font-semibold text-slate-400 tabular-nums select-none">
                  {String(person.id).padStart(2, '0')}
                </span>
                <input
                  type="text"
                  value={person.name}
                  maxLength={28}
                  aria-label={`Nama peserta ${person.id}`}
                  onChange={(e) =>
                    onUpdateParticipant(person.id, e.target.value)
                  }
                  onBlur={(e) => {
                    if (e.target.value.trim() === '') {
                      onUpdateParticipant(person.id, `Peserta ${person.id}`);
                    }
                  }}
                  className="w-full pl-14 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-colors"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
