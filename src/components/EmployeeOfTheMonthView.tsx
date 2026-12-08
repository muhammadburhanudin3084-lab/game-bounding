import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  Maximize2,
  Music,
  Pencil,
  Plus,
  Trash2,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AWARD_TITLE_SUGGESTIONS,
  EmployeeOfTheMonthConfig,
  EmployeeWinnerSlot,
} from '../data/games';
import { soundEngine } from '../utils/sound';

interface EmployeeOfTheMonthViewProps {
  config: EmployeeOfTheMonthConfig;
  muted: boolean;
  onToggleMute: () => void;
  onChangeConfig: (next: EmployeeOfTheMonthConfig) => void;
}

const CELEBRATION_SPARKS = [
  { x: -110, y: -90, color: '#FBBF24' },
  { x: 110, y: -85, color: '#FF4D6D' },
  { x: -130, y: 10, color: '#4361EE' },
  { x: 130, y: 15, color: '#10B981' },
  { x: -80, y: 100, color: '#06B6D4' },
  { x: 85, y: 95, color: '#F59E0B' },
];

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const size = 640;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  return trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function EmployeeOfTheMonthView({
  config,
  muted,
  onToggleMute,
  onChangeConfig,
}: EmployeeOfTheMonthViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [presentMode, setPresentMode] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!presentMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresentMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presentMode]);

  const activeWinners = config.winners;
  const revealedSet = new Set(revealedIds);
  const allRevealed =
    activeWinners.length > 0 &&
    activeWinners.every((w) => revealedSet.has(w.id));

  const setWinnerCount = (targetCount: number) => {
    const clamped = Math.max(1, Math.min(6, targetCount));
    const current = [...config.winners];
    if (clamped <= current.length) {
      onChangeConfig({
        ...config,
        winners: current.slice(0, clamped),
      });
    } else {
      const nextIdStart =
        current.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const added: EmployeeWinnerSlot[] = Array.from(
        { length: clamped - current.length },
        (_, i) => ({
          id: nextIdStart + i,
          awardTitle:
            AWARD_TITLE_SUGGESTIONS[
              (current.length + i) % AWARD_TITLE_SUGGESTIONS.length
            ],
          name: '',
          role: '',
          citation: '',
          photoDataUrl: null,
        })
      );
      onChangeConfig({
        ...config,
        winners: [...current, ...added],
      });
    }
  };

  const handleRemoveWinnerSlot = (id: number) => {
    if (config.winners.length <= 1) return;
    onChangeConfig({
      ...config,
      winners: config.winners.filter((w) => w.id !== id),
    });
    setRevealedIds((prev) => prev.filter((rId) => rId !== id));
  };

  const updateWinner = (id: number, patch: Partial<EmployeeWinnerSlot>) => {
    onChangeConfig({
      ...config,
      winners: config.winners.map((w) =>
        w.id === id ? { ...w, ...patch } : w
      ),
    });
  };

  const handlePhotoUpload = async (winnerId: number, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadErrors((prev) => ({
        ...prev,
        [winnerId]: 'Harap pilih file gambar (JPG, PNG, WebP).',
      }));
      return;
    }
    setUploadErrors((prev) => {
      const next = { ...prev };
      delete next[winnerId];
      return next;
    });

    try {
      const dataUrl = await resizeImageToDataUrl(file);
      updateWinner(winnerId, { photoDataUrl: dataUrl });
    } catch (err) {
      setUploadErrors((prev) => ({
        ...prev,
        [winnerId]:
          err instanceof Error ? err.message : 'Gagal memproses foto.',
      }));
    }
  };

  const handleRevealOne = (id: number) => {
    if (revealedSet.has(id)) return;
    soundEngine.playEmployeeSurprise();
    setRevealedIds((prev) => [...prev, id]);
  };

  const handleHideOne = (id: number) => {
    setRevealedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleRevealAll = () => {
    soundEngine.playEmployeeSurprise();
    setRevealedIds(activeWinners.map((w) => w.id));
  };

  const handleHideAll = () => {
    setRevealedIds([]);
  };

  const handleSaveAndHide = () => {
    setRevealedIds([]);
    setIsEditing(false);
  };

  const gridClass =
    activeWinners.length === 1
      ? 'grid-cols-1 max-w-md mx-auto'
      : activeWinners.length === 2
        ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  const renderRevealCard = (winner: EmployeeWinnerSlot, index: number) => {
    const isRevealed = revealedSet.has(winner.id);
    const displayName = winner.name.trim() || `Kandidat #${index + 1}`;
    const displayAward = winner.awardTitle?.trim() || 'Terbaik Bulan Ini';
    const initials = getInitials(winner.name);

    if (!isRevealed) {
      return (
        <div
          key={winner.id}
          className="rounded-3xl border border-slate-800 bg-slate-900 text-white p-8 flex flex-col items-center justify-between text-center min-h-[400px] space-y-6 shadow-md"
        >
          <div className="w-full flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
            <span>#{String(index + 1).padStart(2, '0')}</span>
            <span>Tersembunyi</span>
          </div>

          <div className="space-y-4 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-amber-400/70 bg-slate-800 flex items-center justify-center">
              <Lock className="w-8 h-8 text-amber-400" />
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-xs font-semibold text-amber-300">
                {displayAward}
              </p>
              <h3 className="font-display text-2xl font-extrabold text-white">
                Siapakah Dia?
              </h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Identitas dan foto masih dirahasiakan. Klik untuk membuka kejutan!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleRevealOne(winner.id)}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 text-slate-950 font-display font-bold text-sm border-b-4 border-amber-600 hover:bg-amber-300 active:border-b-0 active:translate-y-1 transition-all cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4" />
            <span>Tampilkan Siapa</span>
          </button>
        </div>
      );
    }

    return (
      <motion.div
        key={winner.id}
        initial={{ opacity: 0, scale: 0.86 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 21 }}
        className="rounded-3xl border-2 border-amber-400 bg-slate-900 text-white p-8 flex flex-col items-center justify-between text-center min-h-[400px] space-y-5 shadow-xl relative overflow-hidden"
      >
        {/* Celebration Sparks */}
        {CELEBRATION_SPARKS.map((s, sIdx) => (
          <motion.span
            key={sIdx}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
            animate={{
              opacity: [1, 1, 0],
              x: s.x,
              y: s.y,
              scale: [0.6, 1.2, 0.8],
            }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none absolute top-1/2 left-1/2 w-2.5 h-2.5 rounded-xs"
            style={{ backgroundColor: s.color }}
            aria-hidden="true"
          />
        ))}

        <div className="w-full flex items-center justify-between text-xs">
          <span className="font-mono font-semibold text-amber-300">
            {displayAward}
          </span>
          <button
            type="button"
            onClick={() => handleHideOne(winner.id)}
            title="Sembunyikan kartu ini"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Portrait Photo */}
        <div className="space-y-4 flex flex-col items-center">
          <div className="w-36 h-36 rounded-full p-1.5 bg-amber-400 shadow-lg shrink-0">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 flex items-center justify-center">
              {winner.photoDataUrl ? (
                <img
                  src={winner.photoDataUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="font-display text-4xl font-extrabold text-slate-300">
                  {initials}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white text-balance">
              {displayName}
            </h3>
            {winner.role.trim() && (
              <p className="text-sm font-medium text-indigo-300">
                {winner.role.trim()}
              </p>
            )}
          </div>
        </div>

        {winner.citation.trim() ? (
          <p className="text-xs sm:text-sm text-slate-300 italic max-w-xs leading-relaxed pt-3 border-t border-slate-800 w-full">
            &ldquo;{winner.citation.trim()}&rdquo;
          </p>
        ) : (
          <div className="pt-2 text-xs font-medium text-slate-400">
            {config.monthLabel.trim() || 'Bulan Ini'}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 tabular-nums">
            <span>Employee of the Month</span>
            <span aria-hidden="true">·</span>
            <span>{config.monthLabel.trim() || 'Bulan Ini'}</span>
            <span aria-hidden="true">·</span>
            <span>{activeWinners.length} Penghargaan</span>
          </div>
          <p className="text-sm text-slate-600">
            {isEditing
              ? 'Edit predikat terbaik apa, nama manual, dan unggah foto sesuai kebutuhan Anda.'
              : 'Semua nama dan foto disembunyikan di awal agar menjadi kejutan ceria saat dibuka.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {muted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Musik Mati</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Musik Aktif</span>
              </>
            )}
          </button>

          {!isEditing && (
            <button
              type="button"
              onClick={() => soundEngine.playEmployeeSurprise()}
              disabled={muted}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Music className="w-3.5 h-3.5 text-rose-500" />
              <span>Tes Musik Kejutan</span>
            </button>
          )}

          {!isEditing ? (
            <>
              {revealedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleHideAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Sembunyikan</span>
                </button>
              )}

              {!allRevealed && activeWinners.length > 1 && (
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Tampilkan Semua</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPresentMode(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Layar Penuh</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Terbaik &amp; Unggah Foto</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleSaveAndHide}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Simpan &amp; Sembunyikan untuk Presentasi</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode 1: Manual Setup & Editable "Terbaik Apa" */}
      {isEditing ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-end justify-between gap-6 shadow-xs">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Jumlah Penerima Penghargaan Terbaik
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setWinnerCount(n)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        activeWinners.length === n
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {n} Orang
                    </button>
                  ))}
                </div>

                {activeWinners.length < 6 && (
                  <button
                    type="button"
                    onClick={() => setWinnerCount(activeWinners.length + 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Tambah Slot</span>
                  </button>
                )}
              </div>
            </div>

            <div className="w-full sm:w-64">
              <label
                htmlFor="eotm-period-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Periode Bulan
              </label>
              <input
                id="eotm-period-input"
                type="text"
                value={config.monthLabel}
                onChange={(e) =>
                  onChangeConfig({ ...config, monthLabel: e.target.value })
                }
                maxLength={32}
                placeholder="Contoh: Desember 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 ${
              activeWinners.length === 1
                ? 'max-w-xl mx-auto'
                : activeWinners.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {activeWinners.map((winner, idx) => (
              <div
                key={winner.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Apresiasi #{idx + 1}
                    </h3>
                  </div>

                  {activeWinners.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveWinnerSlot(winner.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                {/* Manual Photo Upload */}
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    {winner.photoDataUrl ? (
                      <img
                        src={winner.photoDataUrl}
                        alt={winner.name || `Apresiasi ${idx + 1}`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="w-7 h-7 text-slate-400" />
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>
                        {winner.photoDataUrl ? 'Ganti Foto' : 'Unggah Foto'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          handlePhotoUpload(winner.id, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {winner.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateWinner(winner.id, { photoDataUrl: null })
                        }
                        className="ml-2 inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}

                    {uploadErrors[winner.id] && (
                      <p className="text-xs text-rose-600 font-medium">
                        {uploadErrors[winner.id]}
                      </p>
                    )}
                  </div>
                </div>

                {/* Editable "Terbaik Apa" / Predikat */}
                <div className="space-y-2">
                  <label
                    htmlFor={`winner-award-${winner.id}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Predikat / Terbaik Apa (Bisa Diedit)
                  </label>
                  <input
                    id={`winner-award-${winner.id}`}
                    type="text"
                    value={winner.awardTitle}
                    onChange={(e) =>
                      updateWinner(winner.id, { awardTitle: e.target.value })
                    }
                    maxLength={48}
                    placeholder="Contoh: Terbaik Kolaborasi Tim..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-semibold text-indigo-700 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {AWARD_TITLE_SUGGESTIONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          updateWinner(winner.id, { awardTitle: preset })
                        }
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          winner.awardTitle === preset
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manual Name */}
                <div>
                  <label
                    htmlFor={`winner-name-${winner.id}`}
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama Lengkap (Input Manual)
                  </label>
                  <input
                    id={`winner-name-${winner.id}`}
                    type="text"
                    value={winner.name}
                    onChange={(e) =>
                      updateWinner(winner.id, { name: e.target.value })
                    }
                    maxLength={48}
                    placeholder={`Ketik nama kandidat #${idx + 1}...`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                </div>

                {/* Role */}
                <div>
                  <label
                    htmlFor={`winner-role-${winner.id}`}
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Jabatan / Divisi (opsional)
                  </label>
                  <input
                    id={`winner-role-${winner.id}`}
                    type="text"
                    value={winner.role}
                    onChange={(e) =>
                      updateWinner(winner.id, { role: e.target.value })
                    }
                    maxLength={48}
                    placeholder="Contoh: Tim Kreatif"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                </div>

                {/* Citation */}
                <div>
                  <label
                    htmlFor={`winner-citation-${winner.id}`}
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Catatan Apresiasi (opsional)
                  </label>
                  <textarea
                    id={`winner-citation-${winner.id}`}
                    rows={2}
                    value={winner.citation}
                    onChange={(e) =>
                      updateWinner(winner.id, { citation: e.target.value })
                    }
                    maxLength={140}
                    placeholder="Alasan singkat terpilih bulan ini..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Mode 2: Framed Studio Reveal Stage */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8">
          <div className="text-center space-y-1.5">
            <p className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
              {config.monthLabel.trim() || 'Bulan Ini'} · {revealedIds.length}{' '}
              dari {activeWinners.length} Terbuka
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 text-balance">
              Employee of the Month
            </h1>
          </div>

          <div className={`grid grid-cols-1 gap-6 ${gridClass}`}>
            {activeWinners.map((winner, idx) => renderRevealCard(winner, idx))}
          </div>
        </div>
      )}

      {/* Full-Screen Presentation Mode */}
      {presentMode && (
        <div
          className="fixed inset-0 z-50 bg-slate-950 text-white overflow-y-auto p-6 sm:p-10 flex flex-col justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Presentasi Employee of the Month"
        >
          <div className="max-w-6xl w-full mx-auto space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-amber-300">
                  {config.monthLabel.trim() || 'Bulan Ini'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                  Employee of the Month
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                {revealedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleHideAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Sembunyikan</span>
                  </button>
                )}
                {!allRevealed && activeWinners.length > 1 && (
                  <button
                    type="button"
                    onClick={handleRevealAll}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Tampilkan Semua</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPresentMode(false)}
                  aria-label="Tutup mode presentasi"
                  className="p-2.5 rounded-full bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className={`grid grid-cols-1 gap-6 ${gridClass}`}>
              {activeWinners.map((winner, idx) => renderRevealCard(winner, idx))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
