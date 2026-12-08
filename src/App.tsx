import { useEffect, useState } from 'react';
import {
  DEFAULT_PARTICIPANTS,
  GameState,
  Participant,
  QUESTIONS,
  QuestionItem,
  QuestionOrderMode,
  RoundRecord,
} from './data/questions';
import {
  ActiveGameTab,
  DEFAULT_EOTM_CONFIG,
  EmployeeOfTheMonthConfig,
} from './data/games';
import { SetupView } from './components/SetupView';
import { PlayingView } from './components/PlayingView';
import { SummaryView } from './components/SummaryView';
import { BarangMewakilimuView } from './components/BarangMewakilimuView';
import { EmployeeOfTheMonthView } from './components/EmployeeOfTheMonthView';
import { RulesModal } from './components/RulesModal';
import { soundEngine } from './utils/sound';

const STORAGE_KEY_PARTICIPANTS = 'this_or_that_participants_v1';
const STORAGE_KEY_RECORDS = 'this_or_that_records_v1';
const STORAGE_KEY_BARANG_IDS = 'barang_mewakilimu_done_v1';
const STORAGE_KEY_EOTM_CONFIG = 'eotm_config_v4';

function shuffleQuestions(list: QuestionItem[]): QuestionItem[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadSavedParticipants(): Participant[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PARTICIPANTS);
    if (!raw) return DEFAULT_PARTICIPANTS;
    const parsed = JSON.parse(raw) as Participant[];
    if (Array.isArray(parsed) && parsed.length === 14) {
      return parsed.map((item, idx) => ({
        id: idx + 1,
        name:
          typeof item?.name === 'string' && item.name.trim()
            ? item.name
            : `Peserta ${idx + 1}`,
      }));
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_PARTICIPANTS;
}

function loadSavedRecords(): RoundRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedBarangIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BARANG_IDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSavedEotmConfig(): EmployeeOfTheMonthConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EOTM_CONFIG);
    if (!raw) return DEFAULT_EOTM_CONFIG;
    const parsed = JSON.parse(raw) as Partial<EmployeeOfTheMonthConfig>;
    return {
      monthLabel:
        typeof parsed.monthLabel === 'string'
          ? parsed.monthLabel
          : DEFAULT_EOTM_CONFIG.monthLabel,
      winners:
        Array.isArray(parsed.winners) && parsed.winners.length >= 1
          ? parsed.winners.map((w, idx) => ({
              id: typeof w.id === 'number' ? w.id : idx + 1,
              awardTitle:
                typeof w.awardTitle === 'string'
                  ? w.awardTitle
                  : 'Terbaik Bulan Ini',
              name: typeof w.name === 'string' ? w.name : '',
              role: typeof w.role === 'string' ? w.role : '',
              citation: typeof w.citation === 'string' ? w.citation : '',
              photoDataUrl: w.photoDataUrl || null,
            }))
          : DEFAULT_EOTM_CONFIG.winners,
    };
  } catch {
    return DEFAULT_EOTM_CONFIG;
  }
}

function parseHashRoute(): { tab: ActiveGameTab; state: GameState } {
  if (typeof window === 'undefined') {
    return { tab: 'this-or-that', state: 'SETUP' };
  }
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'barang-mewakilimu') {
    return { tab: 'barang-mewakilimu', state: 'SETUP' };
  }
  if (hash === 'employee-of-the-month') {
    return { tab: 'employee-of-the-month', state: 'SETUP' };
  }
  if (hash === 'this-or-that/main' || hash === 'this-or-that/play') {
    return { tab: 'this-or-that', state: 'PLAYING' };
  }
  if (hash === 'this-or-that/rekap') {
    return { tab: 'this-or-that', state: 'SUMMARY' };
  }
  return { tab: 'this-or-that', state: 'SETUP' };
}

function buildHashRoute(tab: ActiveGameTab, state: GameState): string {
  if (tab === 'barang-mewakilimu') return '#/barang-mewakilimu';
  if (tab === 'employee-of-the-month') return '#/employee-of-the-month';
  if (state === 'PLAYING') return '#/this-or-that/main';
  if (state === 'SUMMARY') return '#/this-or-that/rekap';
  return '#/this-or-that';
}

export default function App() {
  const initialRoute = parseHashRoute();
  const [activeTab, setActiveTab] = useState<ActiveGameTab>(initialRoute.tab);
  const [participants, setParticipants] = useState<Participant[]>(
    loadSavedParticipants
  );
  const [muted, setMuted] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  // Game 1: This or That
  const [gameState, setGameState] = useState<GameState>(initialRoute.state);
  const [orderMode, setOrderMode] = useState<QuestionOrderMode>('sequential');
  const [questionDeck, setQuestionDeck] = useState<QuestionItem[]>(QUESTIONS);
  const [records, setRecords] = useState<RoundRecord[]>(loadSavedRecords);

  // Game 2: Barang yang Mewakilimu
  const [barangCompletedIds, setBarangCompletedIds] =
    useState<number[]>(loadSavedBarangIds);

  // Employee of the Month (editable predikat, 1/2/3+ slots, hidden initially)
  const [eotmConfig, setEotmConfig] =
    useState<EmployeeOfTheMonthConfig>(loadSavedEotmConfig);

  useEffect(() => {
    const nextHash = buildHashRoute(activeTab, gameState);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeTab, gameState]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setActiveTab(parsed.tab);
      if (parsed.tab === 'this-or-that') {
        setGameState(parsed.state);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PARTICIPANTS,
        JSON.stringify(participants)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [participants]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_BARANG_IDS,
        JSON.stringify(barangCompletedIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [barangCompletedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_EOTM_CONFIG,
        JSON.stringify(eotmConfig)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [eotmConfig]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.muted = next;
      return next;
    });
  };

  const handleUpdateParticipant = (id: number, name: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const handleBulkUpdateParticipants = (names: string[]) => {
    setParticipants(
      DEFAULT_PARTICIPANTS.map((def, index) => ({
        id: def.id,
        name: names[index] || def.name,
      }))
    );
  };

  const handleResetParticipants = () => {
    setParticipants(DEFAULT_PARTICIPANTS);
  };

  const startNewThisOrThat = () => {
    const cleanParticipants = participants.map((p) => ({
      id: p.id,
      name: p.name.trim() || `Peserta ${p.id}`,
    }));
    setParticipants(cleanParticipants);

    const deck =
      orderMode === 'shuffled' ? shuffleQuestions(QUESTIONS) : [...QUESTIONS];
    setQuestionDeck(deck);
    setRecords([]);
    setGameState('PLAYING');
    setActiveTab('this-or-that');
  };

  const handleRecordAnswer = (record: RoundRecord) => {
    const nextRecords = [...records, record];
    setRecords(nextRecords);
    if (nextRecords.length >= questionDeck.length) {
      setGameState('SUMMARY');
    }
  };

  const handlePlayAgainThisOrThat = () => {
    setRecords([]);
    setGameState('SETUP');
  };

  const isThisOrThatComplete = records.length >= questionDeck.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FB] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('this-or-that');
              setGameState('SETUP');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Spin &amp; Bond
          </button>

          {/* Zone 2: 4 Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('this-or-that')}
              className={`hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'this-or-that'
                  ? 'text-indigo-600 font-semibold'
                  : ''
              }`}
            >
              1. This or That
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('barang-mewakilimu')}
              className={`hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'barang-mewakilimu'
                  ? 'text-indigo-600 font-semibold'
                  : ''
              }`}
            >
              2. Barang Mewakilimu
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('employee-of-the-month')}
              className={`hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'employee-of-the-month'
                  ? 'text-indigo-600 font-semibold'
                  : ''
              }`}
            >
              Employee of the Month
            </button>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="hover:text-indigo-600 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Aturan
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('this-or-that');
                setGameState('SETUP');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Atur Peserta
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Compact Mode Switcher on Mobile (< md) */}
        <div className="md:hidden flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('this-or-that')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'this-or-that'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            1. This or That
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('barang-mewakilimu')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'barang-mewakilimu'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            2. Barang Mewakilimu
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('employee-of-the-month')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'employee-of-the-month'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Employee of the Month
          </button>
        </div>

        {/* Game 1: This or That */}
        {activeTab === 'this-or-that' && (
          <>
            {gameState === 'SETUP' && (
              <SetupView
                participants={participants}
                orderMode={orderMode}
                onUpdateParticipant={handleUpdateParticipant}
                onBulkUpdateParticipants={handleBulkUpdateParticipants}
                onResetParticipants={handleResetParticipants}
                onChangeOrderMode={setOrderMode}
                onStartGame={startNewThisOrThat}
              />
            )}

            {gameState === 'PLAYING' && !isThisOrThatComplete && (
              <PlayingView
                participants={participants}
                questionDeck={questionDeck}
                records={records}
                muted={muted}
                onToggleMute={handleToggleMute}
                onRecordAnswer={handleRecordAnswer}
                onViewSummary={() => setGameState('SUMMARY')}
              />
            )}

            {(gameState === 'SUMMARY' ||
              (gameState === 'PLAYING' && isThisOrThatComplete)) && (
              <SummaryView
                participants={participants}
                questionDeck={questionDeck}
                records={records}
                isComplete={isThisOrThatComplete}
                onBackToGame={() => setGameState('PLAYING')}
                onPlayAgain={handlePlayAgainThisOrThat}
              />
            )}
          </>
        )}

        {/* Game 2: Barang yang Mewakilimu */}
        {activeTab === 'barang-mewakilimu' && (
          <BarangMewakilimuView
            participants={participants}
            completedIds={barangCompletedIds}
            muted={muted}
            onToggleMute={handleToggleMute}
            onMarkCompleted={(id) =>
              setBarangCompletedIds((prev) =>
                prev.includes(id) ? prev : [...prev, id]
              )
            }
            onResetGame={() => setBarangCompletedIds([])}
          />
        )}

        {/* Employee of the Month */}
        {activeTab === 'employee-of-the-month' && (
          <EmployeeOfTheMonthView
            config={eotmConfig}
            muted={muted}
            onToggleMute={handleToggleMute}
            onChangeConfig={setEotmConfig}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white/70 py-4">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Spin &amp; Bond — Team Bonding &amp; Employee Spotlight</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Panduan Main
            </button>
            <span aria-hidden="true">·</span>
            <span>This or That, Barang Mewakilimu &amp; Employee of the Month</span>
          </div>
        </div>
      </footer>

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
}
