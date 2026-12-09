import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderPlus,
  Gamepad2,
  Headphones,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  QuizMode,
  QuizModePreference,
  QuizOption,
  WordCard,
} from '../types';
import { generateSmartChoices, pickQuizMode } from '../lib/srs';
import { speakEnglish } from '../lib/dictionary';
import { MiniGamesView } from './MiniGamesView';

interface StudyViewProps {
  cards: WordCard[];
  decks: string[];
  initialDeck?: string;
  onSelectDeck?: (deck: string) => void;
  onAnswer: (
    cardId: string,
    isCorrect: boolean,
    chosenDistractors: string[]
  ) => void;
  onCompleteUnitLevel?: (unitName: string, currentStage: number) => void;
  onGoAdd: () => void;
  onLoadSample: () => void;
}

interface UnitGroup {
  unitName: string;
  cards: WordCard[];
}

export function StudyView({
  cards,
  onAnswer,
  onGoAdd,
  onLoadSample,
}: StudyViewProps) {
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
  const [quizSourceCards, setQuizSourceCards] = useState<WordCard[]>([]);
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [initialQueueSize, setInitialQueueSize] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [questionNonce, setQuestionNonce] = useState(0);
  const [wrongInRun, setWrongInRun] = useState(0);

  const unitGroups = useMemo<UnitGroup[]>(() => {
    const map = new Map<string, WordCard[]>();
    for (const c of cards) {
      const list = map.get(c.deck);
      if (list) list.push(c);
      else map.set(c.deck, [c]);
    }
    return Array.from(map.entries()).map(([unitName, unitWords]) => ({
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

  const startQuiz = (targetCards: WordCard[], title: string) => {
    if (targetCards.length === 0) return;
    stopAutoPlay();
    const shuffled = [...targetCards].sort(() => Math.random() - 0.5);
    const ids = shuffled.map((c) => c.id);
    setQuizSourceCards(targetCards);
    setQuizTitle(title);
    setQueueIds(ids);
    setInitialQueueSize(ids.length);
    setSelectedOptionId(null);
    setWrongInRun(0);
    setQuestionNonce((n) => n + 1);
  };

  const exitQuiz = () => {
    setQuizTitle(null);
    setQueueIds([]);
    setSelectedOptionId(null);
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
    if (
      currentCard &&
      activeQuestion?.mode === 'audio-to-uz' &&
      !selectedOptionId
    ) {
      speakEnglish(currentCard.en, currentCard.audioUrl);
    }
  }, [currentCard, activeQuestion?.mode, selectedOptionId]);

  const handleChoose = (option: QuizOption) => {
    if (!currentCard || !activeQuestion || selectedOptionId) return;
    setSelectedOptionId(option.id);
    if (!option.isCorrect) {
      setWrongInRun((n) => n + 1);
    }

    if (activeQuestion.mode === 'uz-to-en') {
      speakEnglish(currentCard.en, currentCard.audioUrl);
    }

    onAnswer(
      currentCard.id,
      option.isCorrect,
      activeQuestion.chosenDistractors
    );
  };

  const handleNext = () => {
    if (!currentCard || !selectedOptionId) return;
    const chosenOpt = activeQuestion?.options.find(
      (o) => o.id === selectedOptionId
    );
    const wasWrong = chosenOpt ? !chosenOpt.isCorrect : false;

    const rest = queueIds.slice(1);
    if (wasWrong) {
      const insertIdx = Math.min(2, rest.length);
      rest.splice(insertIdx, 0, currentCard.id);
    }

    setQueueIds(rest);
    setSelectedOptionId(null);
    setQuestionNonce((n) => n + 1);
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
        <h1 className="empty-title">Hali so‘z qo‘shilmagan</h1>
        <p className="empty-desc">
          Yangi so‘z qo‘shing yoki namuna yuklab darhol boshlang.
        </p>
        <div className="empty-actions">
          <button type="button" className="btn-indigo" onClick={onGoAdd}>
            <Sparkles size={16} aria-hidden="true" />
            So‘z qo‘shish
          </button>
          <button type="button" className="btn-ghost" onClick={onLoadSample}>
            <Play size={15} aria-hidden="true" />
            Namuna yuklash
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

  // Active Quiz Screen
  if (quizTitle) {
    if (!currentCard || !activeQuestion) {
      return (
        <section className="empty-card" aria-label="Yakunlandi">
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
          <h1 className="empty-title">{quizTitle} tugadi!</h1>
          <p className="empty-desc">
            Xatolar soni: <strong>{wrongInRun} ta</strong>. Mustahkamlash uchun
            yana bir marta aylanib chiqishingiz mumkin.
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn-green"
              onClick={() => startQuiz(quizSourceCards, quizTitle)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Yana qayta boshlash
            </button>
            <button type="button" className="btn-ghost" onClick={exitQuiz}>
              <ArrowLeft size={16} aria-hidden="true" />
              Orqaga
            </button>
          </div>
        </section>
      );
    }

    const progressRatio =
      initialQueueSize > 0
        ? Math.min(
            1,
            Math.max(
              0.05,
              (initialQueueSize - queueIds.length) / initialQueueSize
            )
          )
        : 0;

    return (
      <section aria-label="Tezkor test">
        <div className="toolbar-row" style={{ marginBottom: 10 }}>
          <button type="button" className="btn-ghost" onClick={exitQuiz}>
            <ArrowLeft size={15} aria-hidden="true" />
            Orqaga
          </button>

          <span className="chip is-accent mono">
            {quizTitle} · Qoldi: {queueIds.length}
          </span>
        </div>

        <div className="wc-card mobile-quiz-card">
          <div className="quiz-progress-bar" aria-hidden="true">
            <div
              className="quiz-progress-fill"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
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

          {selectedOptionId &&
            (() => {
              const isOk = Boolean(
                activeQuestion.options.find((o) => o.id === selectedOptionId)
                  ?.isCorrect
              );

              return (
                <div
                  className={`feedback-box ${isOk ? 'is-ok' : 'is-err'}`}
                  role="status"
                  aria-live="polite"
                >
                  <div className="feedback-top">
                    <span
                      className={`feedback-status ${isOk ? 'is-ok' : 'is-err'}`}
                    >
                      {isOk ? (
                        <>
                          <CheckCircle2 size={18} aria-hidden="true" />
                          To‘g‘ri! ({currentCard.en} — {currentCard.uz})
                        </>
                      ) : (
                        <>
                          <XCircle size={18} aria-hidden="true" />
                          Xato! To‘g‘risi: {currentCard.en}
                        </>
                      )}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn-green"
                    style={{ width: '100%', minHeight: 50, fontSize: 16 }}
                    onClick={handleNext}
                  >
                    Keyingisi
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
        style={{ maxWidth: 580, marginInline: 'auto', marginBottom: 14 }}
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
          {/* Big One-Tap All 40 Words Button */}
          <div className="popup-task-card is-ready">
            <div className="popup-task-top">
              <span className="popup-ready-pill">
                <span className="pulse-dot" aria-hidden="true" />
                Tezkor rejim · Taymersiz
              </span>
              <span className="leitner-count-pill mono">
                {cards.length} ta so‘z
              </span>
            </div>

            <h2 className="popup-unit-title">
              Barcha {cards.length} ta so‘zni yodlash
            </h2>
            <p className="popup-unit-sub">
              O‘zbekchasi beriladi, inglizchasini topasiz. Xato qilganingiz
              yana qaytib chiqadi.
            </p>

            <div className="popup-task-actions">
              <button
                type="button"
                className="btn-green"
                style={{ flex: 1, minHeight: 50, fontSize: 15 }}
                onClick={() =>
                  startQuiz(cards, `Barcha ${cards.length} ta so‘z`)
                }
              >
                <Play size={17} aria-hidden="true" />
                Hammasini boshlash ({cards.length})
              </button>
            </div>
          </div>

          {/* Per-Unit Cards (20 + 20) */}
          {unitGroups.map((unit) => {
            const isExpanded = expandedUnit === unit.unitName;
            return (
              <div key={unit.unitName} className="popup-task-card">
                <div className="popup-task-top">
                  <span className="popup-wait-pill">
                    <span>{unit.unitName}</span>
                  </span>
                  <span className="leitner-count-pill mono">
                    {unit.cards.length} ta so‘z
                  </span>
                </div>

                <div className="popup-task-actions" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="btn-indigo"
                    style={{ flex: 1, minHeight: 46, fontSize: 14 }}
                    onClick={() => startQuiz(unit.cards, unit.unitName)}
                  >
                    <Play size={16} aria-hidden="true" />
                    Test ({unit.cards.length})
                  </button>

                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ minHeight: 46, paddingInline: 14 }}
                    onClick={() => setGameUnit(unit)}
                  >
                    <Gamepad2 size={16} aria-hidden="true" />
                    O‘yin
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
                    {isExpanded ? 'Yopish' : 'Ko‘rish'}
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
