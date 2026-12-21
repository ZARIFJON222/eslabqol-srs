import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import type { DailyStats, UiLang, WordCard } from './types';
import { buildUnits21To24Cards, isUnit21To24Card } from './data/units21to24';
import { loadUiLang, saveUiLang, UI_TEXT } from './lib/i18n';
import {
  getEnglishVoices,
  getSelectedVoiceUri,
  setSelectedVoiceUri,
  speakEnglish,
  type VoiceOption,
} from './lib/dictionary';
import {
  clearCloudWipePending,
  isCloudWipePending,
  loadCards,
  loadStats,
  loadUnitRounds,
  recordReviewStat,
  saveCards,
  saveUnitRound,
} from './lib/storage';
import {
  getActiveFirebaseConfig,
  getSyncId,
  loadDeletedIds,
  mergeCardLists,
  pushToCloud,
  saveDeletedIds,
  subscribeToCloudSync,
} from './lib/firebase';
import { StudyView } from './components/StudyView';

export function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const [cards, setCards] = useState<WordCard[]>(() => loadCards());
  const [deletedIds, setDeletedIds] = useState<string[]>(() => loadDeletedIds());
  const [stats, setStats] = useState<DailyStats>(() => loadStats());
  const [uiLang, setUiLang] = useState<UiLang>(() => loadUiLang());
  const [unitRounds, setUnitRounds] = useState<Record<string, number>>(() =>
    loadUnitRounds()
  );
  const [studyDeckOverride, setStudyDeckOverride] = useState<string>('all');
  const t = UI_TEXT[uiLang];

  const handleToggleLang = (nextLang: UiLang) => {
    setUiLang(nextLang);
    saveUiLang(nextLang);
  };

  const handleCompleteUnitRound = (unitName: string) => {
    const nextCount = (unitRounds[unitName] ?? 0) + 1;
    setUnitRounds(saveUnitRound(unitName, nextCount));
  };

  const handleSkipYodlash = (unitName: string) => {
    const nextCount = Math.max(2, unitRounds[unitName] ?? 0);
    setUnitRounds(saveUnitRound(unitName, nextCount));
  };

  // Voice settings
  const [voices, setVoices] = useState<VoiceOption[]>(() => getEnglishVoices());
  const [voiceUri, setVoiceUri] = useState<string>(() => getSelectedVoiceUri());

  // Silent background Firebase Cloud Sync
  const syncId = useMemo(() => getSyncId(), []);
  const isApplyingRemoteRef = useRef(false);
  const hasMountedRef = useRef(false);
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const deletedIdsRef = useRef(deletedIds);
  deletedIdsRef.current = deletedIds;
  const statsRef = useRef(stats);
  statsRef.current = stats;

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => setVoices(getEnglishVoices());
    syncVoices();
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
    };
  }, []);

  useEffect(() => {
    saveCards(cards);
    saveDeletedIds(deletedIds);
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      return;
    }
    if (getActiveFirebaseConfig()) {
      void pushToCloud(syncId, cards, statsRef.current, deletedIds);
    }
  }, [cards, deletedIds, syncId]);

  useEffect(() => {
    const unsub = subscribeToCloudSync(
      syncId,
      (remoteCards, remoteDeletedIds) => {
        const combinedDeleted = Array.from(
          new Set([...deletedIdsRef.current, ...remoteDeletedIds])
        );

        if (
          remoteCards.length === 0 &&
          remoteDeletedIds.length === 0 &&
          cardsRef.current.length > 0
        ) {
          void pushToCloud(
            syncId,
            cardsRef.current,
            statsRef.current,
            combinedDeleted
          );
          return;
        }

        if (isCloudWipePending()) {
          const oldRemoteIds = remoteCards
            .filter((c) => !isUnit21To24Card(c))
            .map((c) => c.id);
          const wipeDeleted = Array.from(
            new Set([...combinedDeleted, ...oldRemoteIds])
          );
          const validRemote = remoteCards.filter((c) => isUnit21To24Card(c));
          const mergedClean = mergeCardLists(
            cardsRef.current.length > 0
              ? cardsRef.current
              : buildUnits21To24Cards(),
            validRemote,
            wipeDeleted
          ).filter((c) => isUnit21To24Card(c));
          clearCloudWipePending();
          isApplyingRemoteRef.current = true;
          setDeletedIds(wipeDeleted);
          setCards(mergedClean);
          void pushToCloud(syncId, mergedClean, statsRef.current, wipeDeleted);
          return;
        }

        const merged = mergeCardLists(
          cardsRef.current,
          remoteCards.filter((c) => isUnit21To24Card(c)),
          combinedDeleted
        ).filter((c) => isUnit21To24Card(c));

        const cardsChanged =
          JSON.stringify(merged) !== JSON.stringify(cardsRef.current);
        const deletedChanged =
          combinedDeleted.length !== deletedIdsRef.current.length;

        if (cardsChanged || deletedChanged) {
          isApplyingRemoteRef.current = true;
          if (deletedChanged) setDeletedIds(combinedDeleted);
          if (cardsChanged) setCards(merged);
        }
      },
      () => {
        // background sync status ignored in minimal UI
      }
    );
    return () => {
      if (unsub) unsub();
    };
  }, [syncId]);

  const decks = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      if (c.deck) set.add(c.deck);
    }
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [cards]);

  const selectDeckAndCloseDrawer = (deckName: string) => {
    setStudyDeckOverride(deckName);
    setDrawerOpen(false);
  };

  const handleVoiceChange = (nextUri: string) => {
    setVoiceUri(nextUri);
    setSelectedVoiceUri(nextUri);
    speakEnglish('Hello, ready to practice English', undefined, nextUri);
  };

  const handleAnswer = (
    cardId: string,
    isCorrect: boolean,
    chosenDistractors: string[],
    responseMs: number = 3000
  ) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const mergedRecent = [
          ...chosenDistractors,
          ...(c.recentDistractors || []),
        ].slice(0, 6);
        const prevAvg = c.avgResponseMs ?? responseMs;
        const nextAvg = Math.round(prevAvg * 0.6 + responseMs * 0.4);
        const prevDiff = c.difficultyScore ?? 20;
        let delta = 0;
        if (!isCorrect) delta = 32;
        else if (responseMs >= 8000) delta = 22;
        else if (responseMs >= 5000) delta = 12;
        else if (responseMs < 3800) delta = -18;
        else delta = -6;
        const nextDiff = Math.max(0, Math.min(100, prevDiff + delta));
        return {
          ...c,
          lastReviewedAt: Date.now(),
          lastResponseMs: responseMs,
          avgResponseMs: nextAvg,
          difficultyScore: nextDiff,
          correctCount: isCorrect ? c.correctCount + 1 : c.correctCount,
          wrongCount: isCorrect ? c.wrongCount : c.wrongCount + 1,
          recentDistractors: mergedRecent,
        };
      })
    );
    setStats((prev) => recordReviewStat(prev, isCorrect));
  };

  const handleMarkHard = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const nextDiff = Math.min(100, (c.difficultyScore ?? 20) + 35);
        return {
          ...c,
          difficultyScore: nextDiff,
          wrongCount: c.wrongCount + 1,
        };
      })
    );
  };

  const handleLoadSample = () => {
    const sampleCards = buildUnits21To24Cards();
    setCards(sampleCards);
  };

  return (
    <div className="app-shell">
      <header className="wc-header">
        <div className="app-container">
          <div className="wc-header-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="menu-trigger-btn mobile-only"
                onClick={() => setDrawerOpen(true)}
                aria-label="Menyuni ochish"
              >
                <Menu size={20} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="brand-home-btn"
                onClick={() => setStudyDeckOverride('all')}
              >
                <span className="wc-logo-badge" aria-hidden="true">
                  <Zap size={17} strokeWidth={2.5} />
                </span>
                <span className="wc-brand-title">EslabQol</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="pill-switch" role="group" aria-label="Interface language">
                {(['uz', 'ru'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`pill-switch-btn ${uiLang === lang ? 'is-active' : ''}`}
                    style={{ minHeight: 28, padding: '3px 9px', fontSize: 11, fontWeight: 700 }}
                    onClick={() => handleToggleLang(lang)}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`wc-streak-pill desktop-only ${
                  voiceOpen ? 'is-active-pill' : ''
                }`}
                onClick={() => setVoiceOpen((v) => !v)}
                aria-expanded={voiceOpen}
              >
                <Volume2 size={15} aria-hidden="true" />
                <span>{t.voice}</span>
              </button>

              <span className="wc-streak-pill mono desktop-only">
                {t.todayRepeated(stats.reviewedToday)}
              </span>
            </div>
          </div>

          {voiceOpen && (
            <div
              className="voice-bar desktop-only"
              role="region"
              aria-label="Ovoz sozlamasi"
            >
              <select
                aria-label={t.englishVoice}
                className="field-select"
                style={{ minHeight: 38, padding: '6px 10px', flex: 1 }}
                value={voiceUri}
                onChange={(e) => handleVoiceChange(e.target.value)}
              >
                <option value="auto">{t.autoVoice}</option>
                {voices.map((v) => (
                  <option key={v.uri} value={v.uri}>
                    {v.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-ghost"
                style={{ minHeight: 38, padding: '6px 12px' }}
                onClick={() =>
                  speakEnglish('Practice makes permanent', undefined, voiceUri)
                }
              >
                <Volume2 size={14} aria-hidden="true" />
                Sinash
              </button>
            </div>
          )}
        </div>
      </header>

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          role="presentation"
        >
          <aside
            className="side-drawer"
            aria-label="Yon menyu"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="wc-logo-badge" aria-hidden="true">
                  <Zap size={16} strokeWidth={2.5} />
                </span>
                <div>
                  <div className="wc-brand-title" style={{ fontSize: 17 }}>
                    EslabQol
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {t.todayRepeated(stats.reviewedToday)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="menu-trigger-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Menyuni yopish"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            {decks.length > 0 && (
              <div className="drawer-section">
                <div className="drawer-section-title">{t.unitsQuickJump}</div>
                <div className="drawer-unit-list">
                  <button
                    type="button"
                    className={`drawer-unit-chip ${
                      studyDeckOverride === 'all' ? 'is-active' : ''
                    }`}
                    onClick={() => selectDeckAndCloseDrawer('all')}
                  >
                    {t.all} ({cards.length})
                  </button>
                  {decks.map((d) => {
                    const count = cards.filter((c) => c.deck === d).length;
                    return (
                      <button
                        key={d}
                        type="button"
                        className={`drawer-unit-chip ${
                          studyDeckOverride === d ? 'is-active' : ''
                        }`}
                        onClick={() => selectDeckAndCloseDrawer(d)}
                      >
                        {d} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="drawer-section">
              <div className="drawer-section-title">{t.englishVoice}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  aria-label={t.englishVoice}
                  className="field-select"
                  style={{ minHeight: 38, padding: '6px 10px', fontSize: 13 }}
                  value={voiceUri}
                  onChange={(e) => handleVoiceChange(e.target.value)}
                >
                  <option value="auto">{t.autoVoice}</option>
                  {voices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ minHeight: 38, padding: '6px 10px' }}
                  onClick={() =>
                    speakEnglish('Practice makes permanent', undefined, voiceUri)
                  }
                  title="Ovozni sinab ko‘rish"
                >
                  <Volume2 size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      <main className="app-main">
        <div className="app-container">
          <StudyView
            cards={cards}
            decks={decks}
            initialDeck={studyDeckOverride}
            onSelectDeck={setStudyDeckOverride}
            onAnswer={handleAnswer}
            uiLang={uiLang}
            unitRounds={unitRounds}
            onCompleteUnitRound={handleCompleteUnitRound}
            onSkipYodlash={handleSkipYodlash}
            onMarkHard={handleMarkHard}
            onLoadSample={handleLoadSample}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
