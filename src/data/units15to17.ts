import type { PartOfSpeech, WordCard } from '../types';

export interface SeedWordEntry {
  en: string;
  uz: string;
  pos: PartOfSpeech;
  deck: string;
}

export const UNITS_15_TO_17_WORDS: SeedWordEntry[] = [
  // Unit 15 (Rasm 1)
  { en: 'affair', uz: 'marosim, voqea', pos: 'noun', deck: 'Unit 15' },
  { en: 'assembly', uz: 'assambleya', pos: 'noun', deck: 'Unit 15' },
  { en: 'bless', uz: 'duo qilmoq', pos: 'verb', deck: 'Unit 15' },
  { en: 'cereal', uz: 'boshoqli taom', pos: 'noun', deck: 'Unit 15' },
  { en: 'cheerful', uz: 'xursand, quvnoq', pos: 'adj', deck: 'Unit 15' },
  { en: 'diameter', uz: 'diametr', pos: 'noun', deck: 'Unit 15' },
  { en: 'exploit', uz: 'ekspluatatsiya qilmoq, foydalanmoq', pos: 'verb', deck: 'Unit 15' },
  { en: 'famine', uz: 'ocharchilik', pos: 'noun', deck: 'Unit 15' },
  { en: 'harvest', uz: "hosil, o'rim", pos: 'noun', deck: 'Unit 15' },
  { en: 'merry', uz: 'shod, xursand', pos: 'adj', deck: 'Unit 15' },
  { en: 'nut', uz: "yong'oq", pos: 'noun', deck: 'Unit 15' },
  { en: 'pardon', uz: 'kechirmoq', pos: 'verb', deck: 'Unit 15' },
  { en: 'pharaoh', uz: "fir'avn", pos: 'noun', deck: 'Unit 15' },
  { en: 'ripe', uz: 'pishgan, yetilgan', pos: 'adj', deck: 'Unit 15' },
  { en: 'roast', uz: 'kabob qilmoq', pos: 'verb', deck: 'Unit 15' },
  { en: 'routine', uz: 'belgilangan tartib', pos: 'noun', deck: 'Unit 15' },
  { en: 'scheme', uz: 'loyiha, reja', pos: 'noun', deck: 'Unit 15' },
  { en: 'slim', uz: 'ingichka, yupqa', pos: 'adj', deck: 'Unit 15' },
  { en: 'stove', uz: 'pech, pechka', pos: 'noun', deck: 'Unit 15' },
  { en: 'theft', uz: "o'g'irlik", pos: 'noun', deck: 'Unit 15' },

  // Unit 16 (Rasm 2)
  { en: 'adolescent', uz: "o'spirin", pos: 'noun', deck: 'Unit 16' },
  { en: 'aptitude', uz: "tug'ma iqtidor", pos: 'noun', deck: 'Unit 16' },
  { en: 'compliment', uz: 'maqtamoq', pos: 'verb', deck: 'Unit 16' },
  { en: 'hinder', uz: "to'sqinlik qilmoq", pos: 'verb', deck: 'Unit 16' },
  { en: 'journalism', uz: 'jurnalistika', pos: 'noun', deck: 'Unit 16' },
  { en: 'jury', uz: "sud hay'ati", pos: 'noun', deck: 'Unit 16' },
  { en: 'justice', uz: 'adolat', pos: 'noun', deck: 'Unit 16' },
  { en: 'liberty', uz: 'ozodlik', pos: 'noun', deck: 'Unit 16' },
  { en: 'literary', uz: 'adabiyotga oid', pos: 'adj', deck: 'Unit 16' },
  { en: 'pharmacy', uz: 'dorixona', pos: 'noun', deck: 'Unit 16' },
  { en: 'pill', uz: 'hapdori', pos: 'noun', deck: 'Unit 16' },
  { en: 'presume', uz: "deb o'ylamoq", pos: 'verb', deck: 'Unit 16' },
  { en: 'privacy', uz: "yolg'izlik, xolilik", pos: 'noun', deck: 'Unit 16' },
  { en: 'punishment', uz: 'jazo', pos: 'noun', deck: 'Unit 16' },
  { en: 'sensible', uz: 'aqlli, mulohazali', pos: 'adj', deck: 'Unit 16' },
  { en: 'slice', uz: "burda, bo'lak", pos: 'noun', deck: 'Unit 16' },
  { en: 'sorrow', uz: "qayg'u, g'am", pos: 'noun', deck: 'Unit 16' },
  { en: 'straw', uz: 'naycha', pos: 'noun', deck: 'Unit 16' },
  { en: 'swell', uz: 'kattalashmoq', pos: 'verb', deck: 'Unit 16' },
  { en: 'tidy', uz: 'tartibli', pos: 'adj', deck: 'Unit 16' },

  // Unit 17 (Rasm 3)
  { en: 'affection', uz: 'sevgi, muhabbat', pos: 'noun', deck: 'Unit 17' },
  { en: 'agency', uz: 'agentlik', pos: 'noun', deck: 'Unit 17' },
  { en: 'ash', uz: 'kul', pos: 'noun', deck: 'Unit 17' },
  { en: 'confine', uz: 'qamamoq, kichik joyda saqlamoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'dismiss', uz: "rad etmoq, e'tiborsiz qoldirmoq", pos: 'verb', deck: 'Unit 17' },
  { en: 'erupt', uz: 'otilib chiqmoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'fate', uz: 'taqdir, qismat', pos: 'noun', deck: 'Unit 17' },
  { en: 'lava', uz: 'lava', pos: 'noun', deck: 'Unit 17' },
  { en: 'miserable', uz: "g'amgin, xafa", pos: 'adj', deck: 'Unit 17' },
  { en: 'navigate', uz: 'boshqarmoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'originate', uz: "paydo bo'lmoq, vujudga kelmoq", pos: 'verb', deck: 'Unit 17' },
  { en: 'remainder', uz: 'qolgan, qoldiq', pos: 'noun', deck: 'Unit 17' },
  { en: 'retrieve', uz: 'topmoq, qaytarib olmoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'shallow', uz: 'sayoz', pos: 'adj', deck: 'Unit 17' },
  { en: 'slope', uz: 'qiyalik, nishab', pos: 'noun', deck: 'Unit 17' },
  { en: 'span', uz: 'davom etmoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'superstition', uz: 'irim-sirim', pos: 'noun', deck: 'Unit 17' },
  { en: 'sympathy', uz: 'achinish', pos: 'noun', deck: 'Unit 17' },
  { en: 'vibrate', uz: 'tebranmoq, titramoq', pos: 'verb', deck: 'Unit 17' },
  { en: 'wander', uz: 'aylanib yurmoq', pos: 'verb', deck: 'Unit 17' },
];

export function buildUnits15To17Cards(now: number = Date.now()): WordCard[] {
  return UNITS_15_TO_17_WORDS.map((item, idx) => ({
    id: `u1517-${item.deck.toLowerCase().replace(/\s+/g, '')}-${idx}-${item.en}`,
    en: item.en,
    uz: item.uz,
    pos: item.pos,
    deck: item.deck,
    stage: 0,
    nextReviewAt: now + idx,
    createdAt: now,
    correctCount: 0,
    wrongCount: 0,
    recentDistractors: [],
    difficultyScore: 0,
  }));
}
