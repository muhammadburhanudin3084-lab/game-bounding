export interface QuestionItem {
  id: number;
  prompt: string;
  optionA: string;
  optionB: string;
  topic: string;
}

export interface Participant {
  id: number;
  name: string;
}

export interface RoundRecord {
  roundNumber: number;
  questionId: number;
  participantId: number;
  choice: 'A' | 'B';
  note?: string;
}

export type QuestionOrderMode = 'sequential' | 'shuffled';
export type GameState = 'SETUP' | 'PLAYING' | 'SUMMARY';

export const QUESTIONS: QuestionItem[] = [
  {
    id: 1,
    prompt: 'Introvert atau extrovert?',
    optionA: 'Introvert',
    optionB: 'Extrovert',
    topic: 'Kepribadian',
  },
  {
    id: 2,
    prompt: 'PNS atau pegawai swasta?',
    optionA: 'PNS',
    optionB: 'Pegawai swasta',
    topic: 'Karier',
  },
  {
    id: 3,
    prompt: 'Work from home atau work from office?',
    optionA: 'Work from home',
    optionB: 'Work from office',
    topic: 'Gaya Kerja',
  },
  {
    id: 4,
    prompt: 'Jadi pendengar atau yang curhat?',
    optionA: 'Jadi pendengar',
    optionB: 'Yang curhat',
    topic: 'Relasi',
  },
  {
    id: 5,
    prompt: 'Chat atau telepon?',
    optionA: 'Chat',
    optionB: 'Telepon',
    topic: 'Komunikasi',
  },
  {
    id: 6,
    prompt: 'Healing ke pantai atau gunung?',
    optionA: 'Healing ke pantai',
    optionB: 'Healing ke gunung',
    topic: 'Liburan',
  },
  {
    id: 7,
    prompt: 'Menjadi ketua atau menjadi anggota?',
    optionA: 'Menjadi ketua',
    optionB: 'Menjadi anggota',
    topic: 'Peran Tim',
  },
  {
    id: 8,
    prompt: 'Spontan atau terencana?',
    optionA: 'Spontan',
    optionB: 'Terencana',
    topic: 'Kebiasaan',
  },
  {
    id: 9,
    prompt: 'Jalan-jalan atau baca buku?',
    optionA: 'Jalan-jalan',
    optionB: 'Baca buku',
    topic: 'Waktu Luang',
  },
  {
    id: 10,
    prompt: 'Deadline mepet atau dicicil dari jauh hari?',
    optionA: 'Deadline mepet',
    optionB: 'Dicicil dari jauh hari',
    topic: 'Produktivitas',
  },
  {
    id: 11,
    prompt: 'Kopi atau non-kopi?',
    optionA: 'Kopi',
    optionB: 'Non-kopi',
    topic: 'Minuman',
  },
  {
    id: 12,
    prompt: 'Nonton di bioskop atau maraton series di rumah?',
    optionA: 'Nonton di bioskop',
    optionB: 'Maraton series di rumah',
    topic: 'Hiburan',
  },
  {
    id: 13,
    prompt: 'Makan bubur diaduk atau tidak diaduk?',
    optionA: 'Diaduk',
    optionB: 'Tidak diaduk',
    topic: 'Kuliner',
  },
  {
    id: 14,
    prompt: 'Morning person atau night owl?',
    optionA: 'Morning person',
    optionB: 'Night owl',
    topic: 'Ritme Harian',
  },
];

export const DEFAULT_PARTICIPANTS: Participant[] = Array.from({ length: 14 }, (_, index) => ({
  id: index + 1,
  name: `Peserta ${index + 1}`,
}));

export const WHEEL_PALETTE: string[] = [
  '#FF4D6D', // Electric Coral
  '#4361EE', // Cobalt Indigo
  '#06B6D4', // Vivid Cyan
  '#F59E0B', // Sunny Amber
  '#10B981', // Mint Emerald
  '#8B5CF6', // Vivid Violet
  '#FB5607', // Tangerine
  '#EC4899', // Berry Pink
  '#0284C7', // Ocean Blue
  '#14B8A6', // Fresh Teal
  '#E11D48', // Crimson Red
  '#6366F1', // Royal Indigo
  '#EA580C', // Bright Orange
  '#059669', // Forest Emerald
];
