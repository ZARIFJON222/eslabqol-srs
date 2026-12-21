import type { UiLang } from '../types';

const LANG_KEY = 'eslabqol_ui_lang_v1';

export function loadUiLang(): UiLang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'ru' ? 'ru' : 'uz';
  } catch {
    return 'uz';
  }
}

export function saveUiLang(lang: UiLang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export const UI_TEXT = {
  uz: {
    study: 'Mashq',
    studyFull: 'Mashq (Yodlash)',
    add: "Qo'shish",
    addFull: "Yangi so'z qo'shish",
    library: "So'zlar",
    libraryFull: "Barcha so'zlar va Unitlar",
    ai: 'AI Ustoz',
    aiFull: 'AI Ustoz (Nazorat & Vazifa)',
    voice: 'Ovoz',
    cloud: 'Cloud',
    cloudOff: 'Cloud uzilgan',
    syncError: 'Xato',
    syncing: 'Ulanmoqda...',
    todayRepeated: (n: number) => `Bugun: ${n} ta takrorlandi`,
    unitsQuickJump: "Unitlar (Tezkor o'tish)",
    all: 'Barchasi',
    englishVoice: 'Inglizcha ovoz (Talaffuz)',
    autoVoice: "Avto (Lug'at audio + standart)",
    firebaseSync: 'Firebase Sinxronizatsiya (Kompyuter ↔ Telefon)',
    save: 'Saqlash',
    back: 'Orqaga',
    left: 'Qoldi',
    listen: 'Tinglash',
    pronounce: 'Talaffuz',
    next: 'Keyingi',
    finish: 'Yakunlash',
    finishedTitle: (title: string) => `${title} tugadi!`,
    mistakesCount: (n: number) => `Xatolar soni: ${n} ta.`,
    restart: 'Yana qayta boshlash',
    quickMode: 'Tezkor rejim · Taymersiz',
    wordsCount: (n: number) => `${n} ta so'z`,
    studyAllTitle: (n: number) => `Barcha ${n} ta so'zni yodlash`,
    studyAllSub:
      "O'zbekchasi beriladi, inglizchasini topasiz. Har bir so'z kamida 3 marta chiqadi; qiynalgan yoki sekin topgan so'zlar yana navbatga qo'shiladi.",
    startAll: (n: number) => `Hammasini boshlash (${n})`,
    testBtn: (n: number) => `Test (${n})`,
    gameBtn: "O'yin",
    viewBtn: "Ko'rish",
    closeBtn: 'Yopish',
    stageYodlash: (round: number) => `Yodlash · ${round}/2`,
    stageReinforce: 'Mustahkamlash',
    fastAnswer: (sec: string) => `⚡ ${sec}s`,
    slowAnswer: (sec: string) => `🐢 ${sec}s — yana navbatga qo'shildi`,
    wrongRequeue: "↻ Yana navbatga qo'shildi",
    hardBadge: 'Qiyin',
    emptyTitle: "Hali so'z qo'shilmagan",
    emptyDesc: "Yangi so'z qo'shing yoki Unit 21-24 ni yuklab darhol boshlang.",
    addWordBtn: "So'z qo'shish",
    loadSampleBtn: 'Unit 21-24 yuklash',
    correctLabel: "To'g'ri!",
    wrongLabel: "Xato — to'g'ri javob:",
    recallPrompt: "Avval miyangizda eslab ko'ring...",
    recallShowOptions: 'Esladim · Variantlarni ochish',
    recallDontKnow: 'Bilmadim',
    flashcardReveal: "Javobni ko'rish",
    flashcardKnew: "To'g'ri topdim",
    flashcardForgot: 'Topolmadim',
    recallToggle: 'Avval eslash',
    yodlashBtn: (round: number) => `O'qib yodlash (${round}/2)`,
    yodlashFinishedTitle: (unit: string, round: number) =>
      round >= 2
        ? `${unit} — Mustahkamlash ochildi!`
        : `${unit} — 1-yodlash tugadi!`,
    yodlashFinishedDesc: (round: number) =>
      round >= 2
        ? "Ajoyib! 2 marta o'qib yodladingiz. Endi Mustahkamlash (qaytarish) rejimida bilimingizni sinang."
        : "1-bosqich tugadi. Endi yana 1 marta o'qib yodlasangiz, Mustahkamlash rejimi ochiladi.",
    yodlashStartNext: (round: number) =>
      round >= 2 ? 'Mustahkamlashni boshlash' : '2-yodlashni boshlash (2/2)',
    markHardBtn: 'Qiyin (tez-tez chiqsin)',
    markedHardDone: 'Qiyin deb belgilandi',
    rereadBtn: "Qayta o'qish",
    reinforceBtn: 'Mustahkamlash',
    skipYodlashBtn: "O'tkazib yuborish",
    styleChoices: 'Variantli',
    styleRecall: 'Avval eslash',
    styleFlashcard: 'Variantsiz',
  },
  ru: {
    study: 'Практика',
    studyFull: 'Практика (Запоминание)',
    add: 'Добавить',
    addFull: 'Добавить новое слово',
    library: 'Слова',
    libraryFull: 'Все слова и Юниты',
    ai: 'AI Учитель',
    aiFull: 'AI Учитель (Контроль)',
    voice: 'Голос',
    cloud: 'Облако',
    cloudOff: 'Не подключено',
    syncError: 'Ошибка',
    syncing: 'Подключение...',
    todayRepeated: (n: number) => `Сегодня: ${n} повторений`,
    unitsQuickJump: 'Юниты (Быстрый переход)',
    all: 'Все',
    englishVoice: 'Английский голос (Произношение)',
    autoVoice: 'Авто (Аудио словаря + стандарт)',
    firebaseSync: 'Синхронизация Firebase (ПК ↔ Телефон)',
    save: 'Сохранить',
    back: 'Назад',
    left: 'Осталось',
    listen: 'Слушать',
    pronounce: 'Произношение',
    next: 'Далее',
    finish: 'Завершить',
    finishedTitle: (title: string) => `${title} завершён!`,
    mistakesCount: (n: number) => `Ошибок: ${n}.`,
    restart: 'Начать заново',
    quickMode: 'Быстрый режим · Без таймера',
    wordsCount: (n: number) => `${n} слов`,
    studyAllTitle: (n: number) => `Выучить все ${n} слов`,
    studyAllSub:
      'Показывается перевод, нужно выбрать английское слово. Каждое слово выпадает минимум 3 раза; сложные или долгие слова возвращаются в очередь.',
    startAll: (n: number) => `Начать все (${n})`,
    testBtn: (n: number) => `Тест (${n})`,
    gameBtn: 'Игра',
    viewBtn: 'Открыть',
    closeBtn: 'Закрыть',
    stageYodlash: (round: number) => `Запоминание · ${round}/2`,
    stageReinforce: 'Закрепление',
    fastAnswer: (sec: string) => `⚡ ${sec}с`,
    slowAnswer: (sec: string) => `🐢 ${sec}с — добавлено в очередь`,
    wrongRequeue: '↻ Снова добавлено в очередь',
    hardBadge: 'Сложное',
    emptyTitle: 'Слова ещё не добавлены',
    emptyDesc: 'Добавьте новые слова или загрузите Unit 21-24 для старта.',
    addWordBtn: 'Добавить слово',
    loadSampleBtn: 'Загрузить Unit 21-24',
    correctLabel: 'Верно!',
    wrongLabel: 'Ошибка — правильный ответ:',
    recallPrompt: 'Сначала вспомните перевод сами...',
    recallShowOptions: 'Вспомнил · Открыть варианты',
    recallDontKnow: 'Не знаю',
    flashcardReveal: 'Показать ответ',
    flashcardKnew: 'Вспомнил верно',
    flashcardForgot: 'Не вспомнил',
    recallToggle: 'Сначала вспомнить',
    yodlashBtn: (round: number) => `Учить слова (${round}/2)`,
    yodlashFinishedTitle: (unit: string, round: number) =>
      round >= 2
        ? `${unit} — Закрепление открыто!`
        : `${unit} — 1-й круг пройден!`,
    yodlashFinishedDesc: (round: number) =>
      round >= 2
        ? 'Отлично! Вы прочитали и выучили слова 2 раза. Теперь закрепите их в режиме повторения.'
        : '1-й круг завершён. Прочитайте ещё раз (2/2), чтобы открыть режим Закрепления.',
    yodlashStartNext: (round: number) =>
      round >= 2 ? 'Начать Закрепление' : 'Начать 2-й круг (2/2)',
    markHardBtn: 'Сложное (повторять чаще)',
    markedHardDone: 'Отмечено как сложное',
    rereadBtn: 'Повторить чтение',
    reinforceBtn: 'Закрепление',
    skipYodlashBtn: 'Пропустить',
    styleChoices: 'С вариантами',
    styleRecall: 'Сначала вспомнить',
    styleFlashcard: 'Без вариантов',
  },
} as const;
