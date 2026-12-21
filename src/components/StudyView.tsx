import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Eye,
  FolderPlus,
  Gamepad2,
  Headphones,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  QuizMode,
  QuizModePreference,
  QuizOption,
  UiLang,
  WordCard,
} from '../types';
import { generateSmartChoices, pickQuizMode } from '../lib/srs';
import { speakEnglish } from '../lib/dictionary';
import { UI_TEXT } from '../lib/i18n';
import { MiniGamesView } from './MiniGamesView';

interface StudyViewProps {
  cards: WordCard[];
  decks: string[];
  initialDeck?: string;
  onSelectDeck?: (deck: string) => void;
  onAnswer: (
    cardId: string,
    isCorrect: boolean,
    chosenDistractors: string[],
    responseMs?: number
  ) => void;
  onCompleteUnitLevel?: (unitName: string, currentStage: number) => void;
  uiLang?: UiLang;
  unitRounds?: Record<string, number>;
  onCompleteUnitRound?: (unitName: string) => void;
  onSkipYodlash?: (unitName: string) => void;
  onMarkHard?: (cardId: string) => void;
  onLoadSample: () => void;
}

interface UnitGroup {
  unitName: string;
  cards: WordCard[];
}

export function StudyView({
  cards,
  onAnswer,
  uiLang = 'uz',
  unitRounds = {},
  onCompleteUnitRound,
  onSkipYodlash,
  onMarkHard,
  onLoadSample,
}: StudyViewProps) {
  const t = UI_TEXT[uiLang];
  const [modePref, setModePref] = useState<QuizModePreference>('uz-to-en');
  const [expandedUnit, setExpandedUnit] = useState<string | null>(null);
  const [roadReaderOpen, setRoadReaderOpen] = useState<boolean>(false);
  const [gameUnit, setGameUnit] = useState<UnitGroup | null>(null);
  const [autoPlaying, setAutoPlaying] = useState<boolean>(false);
  const [activeAudioWordId, setActiveAudioWordId] = useState<string | null>(
    null
  );
  const autoPlayTimerRef = useRef<number | null>(null);

  // Active Quiz state
  const [quizTitle, setQuizTitle] = useState<string | null>(null);
  const [quizUnitName, setQuizUnitName] = useState<string | null>(null);
  const [quizSourceCards, setQuizSourceCards] = useState<WordCard[]>([]);

  // Yodlash (Read & Memorize 2 rounds) state
  const [yodlashUnit, setYodlashUnit] = useState<UnitGroup | null>(null);
  const [yodlashIdx, setYodlashIdx] = useState(0);
  const [yodlashHardIds, setYodlashHardIds] = useState<Record<string, boolean>>({});
  const [yodlashDoneRound, setYodlashDoneRound] = useState<number | null>(null);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [initialQueueSize, setInitialQueueSize] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [quizStyle, setQuizStyle] = useState<'choices' | 'recall' | 'flashcard'>(() => {
    try {
      const saved = localStorage.getItem('eslabqol_quiz_style_v1');
      if (saved === 'choices' || saved === 'recall' || saved === 'flashcard') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'choices';
  });
  const [optionsRevealed, setOptionsRevealed] = useState<boolean>(false);
  const [flashcardRevealed, setFlashcardRevealed] = useState<boolean>(false);
  const [manualResult, setManualResult] = useState<'correct' | 'wrong' | null>(null);

  const changeQuizStyle = (next: 'choices' | 'recall' | 'flashcard') => {
    setQuizStyle(next);
    setOptionsRevealed(false);
    setFlashcardRevealed(false);
    try {
      localStorage.setItem('eslabqol_quiz_style_v1', next);
    } catch {
      // ignore
    }
  };
  const [questionNonce, setQuestionNonce] = useState(0);
  const [wrongInRun, setWrongInRun] = useState(0);
  const [answeredInRun, setAnsweredInRun] = useState(0);
  const [lastAnswerMeta, setLastAnswerMeta] = useState<{
    ms: number;
    requeued: boolean;
  } | null>(null);
  const questionShownAtRef = useRef<number>(Date.now());
  const requeueCountRef = useRef<Record<string, number>>({});
  const seenCountRef = useRef<Record<string, number>>({});

  const unitGroups = useMemo<UnitGroup[]>(() => {
    const map = new Map<string, WordCard[]>();
    for (const c of cards) {
      const list = map.get(c.deck);
      if (list) list.push(c);
      else map.set(c.deck, [c]);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([unitName, unitWords]) => ({
        unitName,
        cards: unitWords,
      }));
  }, [cards]);

  const stopAutoPlay = () => {
    if (autoPlayTimerRef.current) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    setAutoPlaying(false);
    setActiveAudioWordId(null);
  };

  useEffect(() => {
    return () => stopAutoPlay();
  }, []);

  const startAutoPlay = (list: WordCard[]) => {
    if (list.length === 0) return;
    stopAutoPlay();
    setAutoPlaying(true);

    let idx = 0;
    const step = () => {
      if (idx >= list.length) {
        stopAutoPlay();
        return;
      }
      const w = list[idx];
      setActiveAudioWordId(w.id);
      speakEnglish(w.en, w.audioUrl);
      idx++;
      autoPlayTimerRef.current = window.setTimeout(step, 3000);
    };
    step();
  };

  const startYodlash = (unit: UnitGroup) => {
    if (unit.cards.length === 0) return;
    stopAutoPlay();
    setYodlashUnit(unit);
    setYodlashIdx(0);
    setYodlashHardIds({});
    setYodlashDoneRound(null);
    const first = unit.cards[0];
    if (first) speakEnglish(first.en, first.audioUrl);
  };

  const exitYodlash = () => {
    setYodlashUnit(null);
    setYodlashIdx(0);
    setYodlashDoneRound(null);
  };

  const skipYodlashToReinforce = (unit: UnitGroup) => {
    onSkipYodlash?.(unit.unitName);
    exitYodlash();
    startQuiz(unit.cards, unit.unitName, unit.unitName);
  };

  const handleYodlashNext = () => {
    if (!yodlashUnit) return;
    const nextIdx = yodlashIdx + 1;
    if (nextIdx >= yodlashUnit.cards.length) {
      const prevRounds = unitRounds[yodlashUnit.unitName] ?? 0;
      onCompleteUnitRound?.(yodlashUnit.unitName);
      setYodlashDoneRound(prevRounds + 1);
      return;
    }
    setYodlashIdx(nextIdx);
    const nextWord = yodlashUnit.cards[nextIdx];
    if (nextWord) speakEnglish(nextWord.en, nextWord.audioUrl);
  };

  const MIN_APPEARANCES = 3;
  const MAX_EXTRA_REQUEUES = 5;

  const startQuiz = (targetCards: WordCard[], title: string, unitName: string | null = null) => {
    if (targetCards.length === 0) return;
    stopAutoPlay();

    const hardPool: WordCard[] = [];
    const restPool: WordCard[] = [];

    for (const c of targetCards) {
      const diff = c.difficultyScore ?? 20;
      const isHard = diff >= 35 || c.wrongCount > c.correctCount;
      if (isHard) hardPool.push(c);
      else restPool.push(c);
    }

    const shuffle = <T,>(arr: T[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const orderedHard = [...hardPool].sort(
      (a, b) =>
        (b.difficultyScore ?? 20) +
        b.wrongCount * 20 -
        ((a.difficultyScore ?? 20) + a.wrongCount * 20)
    );

    // Build 3 full spaced passes so EVERY word appears at least 3 times.
    // Hard words appear earlier in each pass; pass boundaries avoid back-to-back duplicates.
    const queueList: WordCard[] = [];
    for (let pass = 0; pass < MIN_APPEARANCES; pass++) {
      const passCards =
        pass === 0
          ? [...orderedHard, ...shuffle(restPool)]
          : [...shuffle(orderedHard), ...shuffle(restPool)];

      if (
        queueList.length > 0 &&
        passCards.length > 1 &&
        queueList[queueList.length - 1].id === passCards[0].id
      ) {
        const swapIdx = passCards.findIndex((c) => c.id !== passCards[0].id);
        if (swapIdx > 0) {
          [passCards[0], passCards[swapIdx]] = [passCards[swapIdx], passCards[0]];
        }
      }
      queueList.push(...passCards);
    }

    const ids = queueList.map((c) => c.id);
    requeueCountRef.current = {};
    seenCountRef.current = {};
    setQuizSourceCards(targetCards);
    setQuizTitle(title);
    setQuizUnitName(unitName);
    setQueueIds(ids);
    setInitialQueueSize(ids.length);
    setSelectedOptionId(null);
    setOptionsRevealed(false);
    setFlashcardRevealed(false);
    setManualResult(null);
    setLastAnswerMeta(null);
    setWrongInRun(0);
    setAnsweredInRun(0);
    questionShownAtRef.current = Date.now();
    setQuestionNonce((n) => n + 1);
  };

  const exitQuiz = () => {
    setQuizTitle(null);
    setQuizUnitName(null);
    setQueueIds([]);
    setSelectedOptionId(null);
    setOptionsRevealed(false);
    setFlashcardRevealed(false);
    setManualResult(null);
    setLastAnswerMeta(null);
  };

  const currentCard = useMemo(
    () => cards.find((c) => c.id === queueIds[0]) ?? null,
    [cards, queueIds]
  );

  const activeQuestion = useMemo<{
    cardId: string;
    mode: QuizMode;
    options: QuizOption[];
    chosenDistractors: string[];
  } | null>(() => {
    if (!currentCard) return null;
    const mode = pickQuizMode(currentCard, modePref);
    const { options, chosenDistractors } = generateSmartChoices(
      currentCard,
      cards,
      mode
    );
    return {
      cardId: currentCard.id,
      mode,
      options,
      chosenDistractors,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, modePref, questionNonce]);

  useEffect(() => {
    if (currentCard?.id) {
      questionShownAtRef.current = Date.now();
    }
    if (
      currentCard &&
      activeQuestion?.mode === 'audio-to-uz' &&
      !selectedOptionId
    ) {
      speakEnglish(currentCard.en, currentCard.audioUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard?.id, questionNonce, activeQuestion?.mode]);

  const handleChoose = (option: QuizOption) => {
    if (!currentCard || !activeQuestion || selectedOptionId) return;
    const elapsedMs = Math.max(200, Date.now() - questionShownAtRef.current);
    const usedRequeues = requeueCountRef.current[currentCard.id] ?? 0;
    const shouldRequeue =
      usedRequeues < MAX_EXTRA_REQUEUES && (!option.isCorrect || elapsedMs >= 5000);

    setSelectedOptionId(option.id);
    setLastAnswerMeta({ ms: elapsedMs, requeued: shouldRequeue });
    if (!option.isCorrect) {
      setWrongInRun((n) => n + 1);
    }

    if (activeQuestion.mode === 'uz-to-en') {
      speakEnglish(currentCard.en, currentCard.audioUrl);
    }

    onAnswer(
      currentCard.id,
      option.isCorrect,
      activeQuestion.chosenDistractors,
      elapsedMs
    );
  };

  const advanceQueue = (wasWrong: boolean, elapsedMs: number) => {
    if (!currentCard) return;
    const usedRequeues = requeueCountRef.current[currentCard.id] ?? 0;

    seenCountRef.current[currentCard.id] =
      (seenCountRef.current[currentCard.id] ?? 0) + 1;

    const rest = queueIds.slice(1);
    if (usedRequeues < MAX_EXTRA_REQUEUES) {
      if (wasWrong) {
        requeueCountRef.current[currentCard.id] = usedRequeues + 1;
        // Bring back shortly so the user re-memorizes right away
        rest.splice(Math.min(2, rest.length), 0, currentCard.id);
        // Add a second spaced repeat if not already queued close by
        if (
          usedRequeues + 1 < MAX_EXTRA_REQUEUES &&
          !rest.slice(4, 12).includes(currentCard.id)
        ) {
          requeueCountRef.current[currentCard.id] = usedRequeues + 2;
          rest.splice(Math.min(7, rest.length), 0, currentCard.id);
        }
      } else if (elapsedMs >= 8000) {
        requeueCountRef.current[currentCard.id] = usedRequeues + 1;
        rest.splice(Math.min(4, rest.length), 0, currentCard.id);
      } else if (elapsedMs >= 5000) {
        requeueCountRef.current[currentCard.id] = usedRequeues + 1;
        rest.splice(Math.min(6, rest.length), 0, currentCard.id);
      }
    }

    if (rest.length === 0 && quizUnitName && (unitRounds[quizUnitName] ?? 0) >= 2) {
      onCompleteUnitRound?.(quizUnitName);
    }

    setAnsweredInRun((n) => n + 1);
    setQueueIds(rest);
    setSelectedOptionId(null);
    setOptionsRevealed(false);
    setFlashcardRevealed(false);
    setManualResult(null);
    setLastAnswerMeta(null);
    setQuestionNonce((n) => n + 1);
  };

  const handleManualCheck = (isCorrect: boolean, autoAdvance: boolean = false) => {
    if (!currentCard || !activeQuestion || manualResult) return;
    const elapsedMs = Math.max(200, Date.now() - questionShownAtRef.current);
    const usedRequeues = requeueCountRef.current[currentCard.id] ?? 0;
    const shouldRequeue =
      usedRequeues < MAX_EXTRA_REQUEUES && (!isCorrect || elapsedMs >= 5000);

    if (!isCorrect) {
      setWrongInRun((n) => n + 1);
    }

    speakEnglish(currentCard.en, currentCard.audioUrl);
    onAnswer(
      currentCard.id,
      isCorrect,
      activeQuestion.chosenDistractors,
      elapsedMs
    );

    if (autoAdvance) {
      advanceQueue(!isCorrect, elapsedMs);
      return;
    }

    setManualResult(isCorrect ? 'correct' : 'wrong');
    setSelectedOptionId(isCorrect ? '__manual_ok__' : '__manual_err__');
    setLastAnswerMeta({ ms: elapsedMs, requeued: shouldRequeue });
  };

  const handleNext = () => {
    if (!currentCard || !selectedOptionId) return;
    const wasWrong =
      manualResult !== null
        ? manualResult === 'wrong'
        : Boolean(
            activeQuestion?.options.find((o) => o.id === selectedOptionId)
              ?.isCorrect === false
          );
    const elapsedMs = lastAnswerMeta?.ms ?? 0;
    advanceQueue(wasWrong, elapsedMs);
  };

  useEffect(() => {
    if (!quizTitle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (!activeQuestion) return;
      if (!selectedOptionId) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < activeQuestion.options.length) {
          e.preventDefault();
          handleChoose(activeQuestion.options[idx]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (cards.length === 0) {
    return (
      <section className="empty-card" aria-label="Boshlash">
        <div className="empty-icon-box" aria-hidden="true">
          <FolderPlus size={26} />
        </div>
        <h1 className="empty-title">{t.emptyTitle}</h1>
        <p className="empty-desc">{t.emptyDesc}</p>
        <div className="empty-actions">
          <button type="button" className="btn-indigo" onClick={onLoadSample}>
            <Play size={15} aria-hidden="true" />
            {t.loadSampleBtn}
          </button>
        </div>
      </section>
    );
  }

  if (gameUnit) {
    return (
      <MiniGamesView
        unitName={gameUnit.unitName}
        words={gameUnit.cards}
        onClose={() => setGameUnit(null)}
      />
    );
  }

  // Active 2-Round Yodlash (Read & Memorize) Screen
  if (yodlashUnit) {
    if (yodlashDoneRound !== null) {
      const unlocked = yodlashDoneRound >= 2;
      const donePct = unlocked ? 100 : 50;
      return (
        <section className="empty-card" aria-label={t.finish}>
          <div
            className="empty-icon-box"
            style={{
              backgroundColor: unlocked
                ? 'var(--accent-green-soft)'
                : 'var(--accent-indigo-soft)',
              color: unlocked ? 'var(--accent-green)' : 'var(--accent-brand)',
            }}
            aria-hidden="true"
          >
            <CheckCircle2 size={28} />
          </div>

          <div style={{ width: '100%', maxWidth: 320, marginBottom: 14 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11,
                fontWeight: 600,
                color: unlocked ? 'var(--accent-green)' : 'var(--accent-brand)',
                marginBottom: 5,
              }}
            >
              <span>
                {unlocked ? t.stageReinforce : t.stageYodlash(yodlashDoneRound)}
              </span>
              <span className="mono">{donePct}%</span>
            </div>
            <div
              style={{
                height: 7,
                width: '100%',
                borderRadius: 999,
                background: 'rgba(148, 163, 255, 0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${donePct}%`,
                  borderRadius: 999,
                  background: unlocked
                    ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                    : 'linear-gradient(90deg, #6366f1, #a78bfa)',
                  transition: 'width 550ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>
          </div>

          <h1 className="empty-title">
            {t.yodlashFinishedTitle(yodlashUnit.unitName, yodlashDoneRound)}
          </h1>
          <p className="empty-desc">{t.yodlashFinishedDesc(yodlashDoneRound)}</p>

          <div className="empty-actions">
            <button
              type="button"
              className={unlocked ? 'btn-green' : 'btn-indigo'}
              onClick={() => {
                const target = yodlashUnit;
                if (unlocked) {
                  exitYodlash();
                  startQuiz(target.cards, target.unitName, target.unitName);
                } else {
                  startYodlash(target);
                }
              }}
            >
              <Play size={16} aria-hidden="true" />
              {t.yodlashStartNext(yodlashDoneRound)}
            </button>
            <button type="button" className="btn-ghost" onClick={exitYodlash}>
              <ArrowLeft size={16} aria-hidden="true" />
              {t.back}
            </button>
          </div>
        </section>
      );
    }

    const w = yodlashUnit.cards[yodlashIdx];
    const currentRound = Math.min(2, (unitRounds[yodlashUnit.unitName] ?? 0) + 1);
    const completedBefore = Math.min(1, unitRounds[yodlashUnit.unitName] ?? 0);
    const ratio = (yodlashIdx + 1) / yodlashUnit.cards.length;
    const fillPct = Math.round(((completedBefore + ratio) / 2) * 100);
    const isMarkedHard = Boolean(yodlashHardIds[w.id]);

    return (
      <section aria-label={t.stageYodlash(currentRound)}>
        <div className="toolbar-row" style={{ marginBottom: 10, gap: 8 }}>
          <button type="button" className="btn-ghost" onClick={exitYodlash}>
            <ArrowLeft size={15} aria-hidden="true" />
            {t.back}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }}
              onClick={() => skipYodlashToReinforce(yodlashUnit)}
            >
              <SkipForward size={14} aria-hidden="true" />
              {t.skipYodlashBtn}
            </button>

            <span className="chip is-accent mono">
              {yodlashUnit.unitName} · {yodlashIdx + 1}/{yodlashUnit.cards.length}
            </span>
          </div>
        </div>

        <div className="wc-card mobile-quiz-card">
          <div style={{ marginBottom: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--accent-brand)',
                marginBottom: 5,
              }}
            >
              <span>{t.stageYodlash(currentRound)}</span>
              <span className="mono">{fillPct}%</span>
            </div>
            <div
              style={{
                height: 6,
                width: '100%',
                borderRadius: 999,
                background: 'rgba(148, 163, 255, 0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.max(4, fillPct)}%`,
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #6366f1, #a78bfa)',
                  transition: 'width 550ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>
          </div>

          <div
            style={{
              textAlign: 'center',
              padding: '22px 12px',
              borderRadius: 16,
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 14,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 8,
              }}
            >
              <h1 className="quiz-word-text" style={{ margin: 0 }}>
                {w.en}
              </h1>
              <button
                type="button"
                className="btn-icon-round"
                aria-label={t.pronounce}
                onClick={() => speakEnglish(w.en, w.audioUrl)}
              >
                <Volume2 size={20} aria-hidden="true" />
              </button>
            </div>

            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: 'var(--accent-green)',
                marginTop: 4,
              }}
            >
              {w.uz}
            </div>

            {w.example && (
              <div
                style={{
                  marginTop: 10,
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}
              >
                💡 {w.example}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn-indigo"
              style={{ width: '100%', minHeight: 52, fontSize: 15 }}
              onClick={handleYodlashNext}
            >
              {yodlashIdx + 1 >= yodlashUnit.cards.length ? t.finish : t.next}
              <ArrowRight size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="btn-ghost"
              disabled={isMarkedHard}
              style={{
                width: '100%',
                minHeight: 42,
                fontSize: 13,
                color: isMarkedHard ? 'var(--accent-amber)' : 'var(--text-muted)',
                borderColor: isMarkedHard ? 'rgba(250, 204, 21, 0.4)' : undefined,
              }}
              onClick={() => {
                setYodlashHardIds((prev) => ({ ...prev, [w.id]: true }));
                onMarkHard?.(w.id);
              }}
            >
              {isMarkedHard ? `✓ ${t.markedHardDone}` : `🔥 ${t.markHardBtn}`}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Active Quiz Screen
  if (quizTitle) {
    if (!currentCard || !activeQuestion) {
      return (
        <section className="empty-card" aria-label={t.finish}>
          <div
            className="empty-icon-box"
            style={{
              backgroundColor: 'var(--accent-green-soft)',
              color: 'var(--accent-green)',
            }}
            aria-hidden="true"
          >
            <CheckCircle2 size={28} />
          </div>
          <h1 className="empty-title">{t.finishedTitle(quizTitle)}</h1>
          <p className="empty-desc">
            {t.mistakesCount(wrongInRun)}
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-green"
              onClick={() => startQuiz(quizSourceCards, quizTitle, quizUnitName)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              {t.restart}
            </button>
            <button type="button" className="btn-ghost" onClick={exitQuiz}>
              <ArrowLeft size={16} aria-hidden="true" />
              {t.back}
            </button>
          </div>
        </section>
      );
    }

    const totalDynamic = answeredInRun + queueIds.length;
    const progressRatio =
      totalDynamic > 0
        ? Math.min(1, Math.max(0.05, answeredInRun / totalDynamic))
        : initialQueueSize > 0
        ? 1
        : 0;

    const completedRounds = quizUnitName ? (unitRounds[quizUnitName] ?? 0) : 0;
    const isReinforce = completedRounds >= 2;
    const stagePct = isReinforce
      ? Math.round(progressRatio * 100)
      : Math.round(((completedRounds + progressRatio) / 2) * 100);
    const stageLabel = isReinforce
      ? t.stageReinforce
      : t.stageYodlash(Math.min(2, completedRounds + 1));

    const wordSeenSoFar = seenCountRef.current[currentCard.id] ?? 0;
    const wordExtra = requeueCountRef.current[currentCard.id] ?? 0;
    const wordTarget = MIN_APPEARANCES + wordExtra;
    const wordStep = Math.min(wordTarget, wordSeenSoFar + 1);

    return (
      <section aria-label={t.study}>
        <div className="toolbar-row" style={{ marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-ghost" onClick={exitQuiz}>
            <ArrowLeft size={15} aria-hidden="true" />
            {t.back}
          </button>

          <div className="pill-switch" role="group" aria-label="Test turi">
            {(
              [
                ['choices', t.styleChoices],
                ['recall', t.styleRecall],
                ['flashcard', t.styleFlashcard],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`pill-switch-btn ${quizStyle === val ? 'is-active' : ''}`}
                style={{ minHeight: 30, padding: '4px 10px', fontSize: 11 }}
                onClick={() => changeQuizStyle(val)}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="chip is-accent mono">
            {quizTitle} · {t.left}: {queueIds.length}
          </span>
        </div>

        <div className="wc-card mobile-quiz-card">
          {/* Top Stage Progression Bar (2x Yodlash -> Mustahkamlash) */}
          <div style={{ marginBottom: 12 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                fontWeight: 600,
                color: isReinforce ? 'var(--accent-green)' : 'var(--accent-brand)',
                marginBottom: 5,
              }}
            >
              <span>{stageLabel}</span>
              <span className="mono" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                <span
                  style={{
                    color: wordExtra > 0 ? 'var(--accent-amber)' : 'var(--text-muted)',
                  }}
                >
                  {wordStep}/{wordTarget}{wordExtra > 0 ? ' ↻' : ''}
                </span>
                <span>{stagePct}%</span>
              </span>
            </div>
            <div
              style={{
                height: 6,
                width: '100%',
                borderRadius: 999,
                background: 'rgba(148, 163, 255, 0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.max(4, stagePct)}%`,
                  borderRadius: 999,
                  background: isReinforce
                    ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                    : 'linear-gradient(90deg, #6366f1, #a78bfa)',
                  transition: 'width 550ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>
          </div>

          <div className="quiz-hero-word">
            {activeQuestion.mode === 'audio-to-uz' && !selectedOptionId ? (
              <button
                type="button"
                className="btn-indigo"
                onClick={() =>
                  speakEnglish(currentCard.en, currentCard.audioUrl)
                }
              >
                <Volume2 size={20} aria-hidden="true" />
                Tinglash
              </button>
            ) : (
              <div className="quiz-word-line">
                <h1 className="quiz-word-text">
                  {activeQuestion.mode === 'uz-to-en'
                    ? currentCard.uz
                    : currentCard.en}
                </h1>
                {activeQuestion.mode !== 'uz-to-en' && (
                  <button
                    type="button"
                    className="btn-icon-round"
                    aria-label="Talaffuz"
                    onClick={() =>
                      speakEnglish(currentCard.en, currentCard.audioUrl)
                    }
                  >
                    <Volume2 size={20} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {activeQuestion.mode !== 'uz-to-en' &&
              currentCard.phonetic &&
              (activeQuestion.mode !== 'audio-to-uz' || selectedOptionId) && (
                <div className="quiz-phonetic">{currentCard.phonetic}</div>
              )}
          </div>

          {quizStyle === 'flashcard' && !selectedOptionId ? (
            !flashcardRevealed ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p
                  style={{
                    margin: 0,
                    textAlign: 'center',
                    fontSize: 12,
                    color: 'var(--text-muted)',
                  }}
                >
                  {t.recallPrompt}
                </p>
                <button
                  type="button"
                  className="btn-indigo"
                  style={{ width: '100%', minHeight: 52, fontSize: 15 }}
                  onClick={() => {
                    setFlashcardRevealed(true);
                    speakEnglish(currentCard.en, currentCard.audioUrl);
                  }}
                >
                  <Eye size={18} aria-hidden="true" />
                  {t.flashcardReveal}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    borderRadius: 14,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface-2)',
                    padding: '14px 16px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {activeQuestion.mode === 'uz-to-en'
                      ? currentCard.en
                      : currentCard.uz}
                  </div>
                  {currentCard.example && (
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: 12,
                        color: 'var(--accent-brand)',
                      }}
                    >
                      💡 {currentCard.example}
                    </div>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{
                      minHeight: 50,
                      borderColor: 'rgba(244, 63, 94, 0.45)',
                      color: 'var(--accent-red)',
                      fontWeight: 600,
                    }}
                    onClick={() => handleManualCheck(false, true)}
                  >
                    <XCircle size={17} aria-hidden="true" />
                    {t.flashcardForgot}
                  </button>
                  <button
                    type="button"
                    className="btn-green"
                    style={{ minHeight: 50, fontWeight: 600 }}
                    onClick={() => handleManualCheck(true, true)}
                  >
                    <CheckCircle2 size={17} aria-hidden="true" />
                    {t.flashcardKnew}
                  </button>
                </div>
              </div>
            )
          ) : quizStyle === 'recall' && !optionsRevealed && !selectedOptionId ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p
                style={{
                  margin: 0,
                  textAlign: 'center',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                {t.recallPrompt}
              </p>
              <button
                type="button"
                className="btn-indigo"
                style={{ width: '100%', minHeight: 52, fontSize: 15 }}
                onClick={() => setOptionsRevealed(true)}
              >
                <Brain size={18} aria-hidden="true" />
                {t.recallShowOptions}
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  width: '100%',
                  minHeight: 44,
                  fontSize: 13,
                  color: 'var(--text-muted)',
                }}
                onClick={() => handleManualCheck(false)}
              >
                <XCircle size={15} aria-hidden="true" />
                {t.recallDontKnow}
              </button>
            </div>
          ) : !manualResult ? (
            <div className="choices-grid" role="list">
              {activeQuestion.options.map((opt, idx) => {
                const isSelected = selectedOptionId === opt.id;
                let stateClass = '';
                if (selectedOptionId) {
                  if (opt.isCorrect) stateClass = 'is-correct';
                  else if (isSelected) stateClass = 'is-wrong';
                  else stateClass = 'is-dimmed';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(selectedOptionId)}
                    className={`choice-card ${stateClass}`}
                    onClick={() => handleChoose(opt)}
                  >
                    <span className="choice-num">{idx + 1}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {selectedOptionId &&
            (() => {
              const isOk =
                manualResult !== null
                  ? manualResult === 'correct'
                  : Boolean(
                      activeQuestion.options.find((o) => o.id === selectedOptionId)
                        ?.isCorrect
                    );

              return (
                <div
                  className={`feedback-box ${isOk ? 'is-ok' : 'is-err'}`}
                  role="status"
                  aria-live="polite"
                >
                  <div className="feedback-top" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <span
                      className={`feedback-status ${isOk ? 'is-ok' : 'is-err'}`}
                    >
                      {isOk ? (
                        <>
                          <CheckCircle2 size={18} aria-hidden="true" />
                          {t.correctLabel} ({currentCard.en} — {currentCard.uz})
                        </>
                      ) : (
                        <>
                          <XCircle size={18} aria-hidden="true" />
                          {t.wrongLabel} {currentCard.en} ({currentCard.uz})
                        </>
                      )}
                    </span>
                    {lastAnswerMeta && (
                      <span
                        className="mono"
                        style={{
                          fontSize: 11,
                          color: lastAnswerMeta.requeued
                            ? 'var(--accent-amber)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {!isOk
                          ? t.wrongRequeue
                          : lastAnswerMeta.requeued
                          ? t.slowAnswer((lastAnswerMeta.ms / 1000).toFixed(1))
                          : t.fastAnswer((lastAnswerMeta.ms / 1000).toFixed(1))}
                      </span>
                    )}
                  </div>
                  {currentCard.example && (
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        marginTop: 4,
                        marginBottom: 8,
                      }}
                    >
                      💡 {currentCard.example}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn-green"
                    style={{ width: '100%', minHeight: 50, fontSize: 16 }}
                    onClick={handleNext}
                  >
                    {t.next}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>
              );
            })()}
        </div>
      </section>
    );
  }

  // Main Ultra-Clean Speed Cramming Screen (Zero Timeframes, Zero Locks!)
  return (
    <section aria-label="Tezkor yodlash">
      <div
        className="toolbar-row"
        style={{
          maxWidth: 580,
          marginInline: 'auto',
          marginBottom: 14,
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div className="pill-switch" role="group" aria-label="Savol yo‘nalishi">
          {(
            [
              ['uz-to-en', 'UZ → EN'],
              ['en-to-uz', 'EN → UZ'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`pill-switch-btn ${modePref === val ? 'is-active' : ''}`}
              style={{ minHeight: 34, padding: '5px 12px', fontSize: 13 }}
              onClick={() => setModePref(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pill-switch" role="group" aria-label="Test turi">
          {(
            [
              ['choices', t.styleChoices],
              ['recall', t.styleRecall],
              ['flashcard', t.styleFlashcard],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`pill-switch-btn ${quizStyle === val ? 'is-active' : ''}`}
              style={{ minHeight: 34, padding: '5px 10px', fontSize: 12 }}
              onClick={() => changeQuizStyle(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`btn-ghost ${roadReaderOpen ? 'is-active-mode' : ''}`}
          style={{ minHeight: 40, whiteSpace: 'nowrap' }}
          onClick={() => {
            stopAutoPlay();
            setRoadReaderOpen((v) => !v);
          }}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>{roadReaderOpen ? 'Testlar' : 'Ro‘yxatda o‘qish'}</span>
        </button>
      </div>

      {roadReaderOpen ? (
        <div
          className="road-reader-wrap"
          style={{ maxWidth: 580, marginInline: 'auto' }}
        >
          <div className="road-reader-header">
            <div>
              <h2 className="leitner-box-title">
                Barcha so‘zlar ({cards.length} ta)
              </h2>
              <p className="leitner-box-desc">
                Kartochka ustiga bossangiz inglizcha talaffuzini o‘qib beradi
              </p>
            </div>

            {autoPlaying ? (
              <button
                type="button"
                className="btn-ghost"
                style={{
                  borderColor: 'var(--accent-red)',
                  color: 'var(--accent-red)',
                }}
                onClick={stopAutoPlay}
              >
                <Square size={15} aria-hidden="true" />
                To‘xtatish
              </button>
            ) : (
              <button
                type="button"
                className="btn-indigo"
                style={{ minHeight: 40, padding: '6px 14px' }}
                onClick={() => startAutoPlay(cards)}
              >
                <Headphones size={16} aria-hidden="true" />
                Avto-o‘qish
              </button>
            )}
          </div>

          <div className="road-card-list">
            {cards.map((w, idx) => {
              const isSpeaking = activeAudioWordId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  className={`road-word-card ${
                    isSpeaking ? 'is-speaking' : ''
                  }`}
                  onClick={() => {
                    setActiveAudioWordId(w.id);
                    speakEnglish(w.en, w.audioUrl);
                  }}
                >
                  <div className="road-word-main">
                    <span className="road-word-index mono">{idx + 1}</span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="road-word-en">{w.en}</div>
                      <div className="road-word-uz">{w.uz}</div>
                    </div>
                  </div>

                  <Volume2
                    size={20}
                    style={{ color: 'var(--accent-brand)', flexShrink: 0 }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="center-tasks-feed">
          {/* Big One-Tap All Words Button */}
          <div className="popup-task-card is-ready">
            <div className="popup-task-top">
              <span className="popup-ready-pill">
                <span className="pulse-dot" aria-hidden="true" />
                {t.quickMode}
              </span>
              <span className="leitner-count-pill mono">
                {t.wordsCount(cards.length)}
              </span>
            </div>

            <h2 className="popup-unit-title">
              {t.studyAllTitle(cards.length)}
            </h2>
            <p className="popup-unit-sub">
              {t.studyAllSub}
            </p>

            <div className="popup-task-actions">
              <button
                type="button"
                className="btn-green"
                style={{ flex: 1, minHeight: 50, fontSize: 15 }}
                onClick={() =>
                  startQuiz(cards, t.studyAllTitle(cards.length), null)
                }
              >
                <Play size={17} aria-hidden="true" />
                {t.startAll(cards.length)}
              </button>
            </div>
          </div>

          {/* Per-Unit Cards */}
          {unitGroups.map((unit) => {
            const isExpanded = expandedUnit === unit.unitName;
            const rounds = unitRounds[unit.unitName] ?? 0;
            const unitReinforce = rounds >= 2;
            const unitPct = unitReinforce ? 100 : Math.round((rounds / 2) * 100);
            return (
              <div key={unit.unitName} className="popup-task-card">
                <div className="popup-task-top">
                  <span className="popup-wait-pill">
                    <span>{unit.unitName}</span>
                  </span>
                  <span
                    className="leitner-count-pill mono"
                    style={{
                      color: unitReinforce ? 'var(--accent-green)' : 'var(--accent-brand)',
                    }}
                  >
                    {unitReinforce
                      ? t.stageReinforce
                      : t.stageYodlash(Math.min(2, rounds + 1))}{' '}
                    · {t.wordsCount(unit.cards.length)}
                  </span>
                </div>

                {/* Mini animated stage bar on unit card */}
                <div
                  style={{
                    height: 4,
                    width: '100%',
                    borderRadius: 999,
                    background: 'rgba(148, 163, 255, 0.12)',
                    overflow: 'hidden',
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(8, unitPct)}%`,
                      borderRadius: 999,
                      background: unitReinforce
                        ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                        : 'linear-gradient(90deg, #6366f1, #a78bfa)',
                      transition: 'width 500ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </div>

                <div className="popup-task-actions" style={{ marginTop: 4 }}>
                  {!unitReinforce ? (
                    <>
                      <button
                        type="button"
                        className="btn-indigo"
                        style={{ flex: 1, minHeight: 46, fontSize: 14 }}
                        onClick={() => startYodlash(unit)}
                      >
                        <BookOpen size={16} aria-hidden="true" />
                        {t.yodlashBtn(Math.min(2, rounds + 1))}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ minHeight: 46, paddingInline: 12 }}
                        onClick={() => skipYodlashToReinforce(unit)}
                      >
                        <SkipForward size={15} aria-hidden="true" />
                        {t.skipYodlashBtn}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-green"
                        style={{ flex: 1, minHeight: 46, fontSize: 14 }}
                        onClick={() => startQuiz(unit.cards, unit.unitName, unit.unitName)}
                      >
                        <Brain size={16} aria-hidden="true" />
                        {t.reinforceBtn} ({unit.cards.length})
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ minHeight: 46, paddingInline: 12 }}
                        onClick={() => startYodlash(unit)}
                        title={t.rereadBtn}
                      >
                        <BookOpen size={15} aria-hidden="true" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ minHeight: 46, paddingInline: 14 }}
                    onClick={() => setGameUnit(unit)}
                  >
                    <Gamepad2 size={16} aria-hidden="true" />
                    {t.gameBtn}
                  </button>

                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ minHeight: 46, paddingInline: 14 }}
                    onClick={() =>
                      setExpandedUnit(isExpanded ? null : unit.unitName)
                    }
                  >
                    <BookOpen size={16} aria-hidden="true" />
                    {isExpanded ? t.closeBtn : t.viewBtn}
                  </button>
                </div>

                {isExpanded && (
                  <div className="leitner-drawer">
                    {unit.cards.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        className="leitner-drawer-row"
                        onClick={() => speakEnglish(w.en, w.audioUrl)}
                      >
                        <Volume2
                          size={16}
                          style={{
                            color: 'var(--accent-brand)',
                            flexShrink: 0,
                          }}
                          aria-hidden="true"
                        />
                        <div
                          style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                        >
                          <strong
                            style={{
                              color: 'var(--text-primary)',
                              fontSize: 15,
                            }}
                          >
                            {w.uz}
                          </strong>{' '}
                          <span
                            style={{
                              color: 'var(--text-secondary)',
                              fontSize: 14,
                            }}
                          >
                            — {w.en}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
