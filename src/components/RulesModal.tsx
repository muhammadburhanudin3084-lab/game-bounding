import { useEffect } from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export function RulesModal({ open, onClose }: RulesModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-indigo-600 mb-1">
              Panduan Fasilitator · 14 Peserta
            </p>
            <h2
              id="rules-modal-title"
              className="font-display text-2xl font-bold text-slate-900"
            >
              Aturan Main Team Bonding
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-xs font-bold text-indigo-600 pt-0.5 tabular-nums">
              01.
            </span>
            <div>
              <span className="font-semibold text-slate-900">
                1. This or That (Spin Dulu, Baru Pertanyaan).
              </span>{' '}
              Putar roda undian terlebih dahulu untuk memilih 1 dari 14 peserta.
              Setelah peserta terpilih, pertanyaan dan pilihan This atau That
              akan muncul untuk dijawab.
            </div>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-bold text-rose-500 pt-0.5 tabular-nums">
              02.
            </span>
            <div>
              <span className="font-semibold text-slate-900">
                2. Barang yang Mewakilimu (Spin Kejutan).
              </span>{' '}
              Tampilan fokus pada roda spin. Setiap peserta yang terpilih akan
              muncul dengan layar kejutan agar langsung bercerita di depan tim.
            </div>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs font-bold text-amber-600 pt-0.5 tabular-nums">
              03.
            </span>
            <div>
              <span className="font-semibold text-slate-900">
                Employee of the Month (Predikat Terbaik Bisa Diedit).
              </span>{' '}
              Atur jumlah penerima (1, 2, 3, atau lebih), edit predikat terbaik
              apa (misal Terbaik Kolaborasi), isi nama, dan unggah foto manual.
              Awalnya semua disembunyikan hingga Anda klik Tampilkan Siapa.
            </div>
          </li>
        </ol>

        <div className="mt-8 pt-5 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            Mengerti, Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
