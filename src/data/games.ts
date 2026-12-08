export type ActiveGameTab =
  | 'this-or-that'
  | 'barang-mewakilimu'
  | 'employee-of-the-month';

export interface EmployeeWinnerSlot {
  id: number;
  awardTitle: string;
  name: string;
  role: string;
  citation: string;
  photoDataUrl: string | null;
}

export interface EmployeeOfTheMonthConfig {
  monthLabel: string;
  winners: EmployeeWinnerSlot[];
}

export const AWARD_TITLE_SUGGESTIONS: string[] = [
  'Terbaik Bulan Ini',
  'Terbaik Kolaborasi Tim',
  'Terbaik Ide Kreatif',
  'Paling Suportif',
  'Paling Gercep & Andal',
  'Mood Booster Terbaik',
];

export const DEFAULT_EOTM_CONFIG: EmployeeOfTheMonthConfig = {
  monthLabel: 'Desember 2026',
  winners: [
    {
      id: 1,
      awardTitle: 'Terbaik Bulan Ini',
      name: '',
      role: '',
      citation: '',
      photoDataUrl: null,
    },
  ],
};
