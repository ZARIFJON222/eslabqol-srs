import type { PartOfSpeech, WordCard } from '../types';

export interface SeedWordEntry {
  en: string;
  uz: string;
  pos: PartOfSpeech;
  deck: string;
  example: string;
}

export const UNITS_17_TO_18_WORDS: SeedWordEntry[] = [
  // Unit 17 (Rasm 1 — 20 words)
  { en: 'affection', uz: 'sevgi, muhabbat', pos: 'noun', deck: 'Unit 17', example: 'show affection · mehr ko‘rsatmoq' },
  { en: 'agency', uz: 'agentlik', pos: 'noun', deck: 'Unit 17', example: 'travel agency · sayohat agentligi' },
  { en: 'ash', uz: 'kul', pos: 'noun', deck: 'Unit 17', example: 'volcanic ash · vulqon kuli' },
  { en: 'confine', uz: 'qamamoq, kichik joyda saqlamoq', pos: 'verb', deck: 'Unit 17', example: 'confine to room · xonaga qamamoq' },
  { en: 'dismiss', uz: "rad etmoq, e'tiborsiz qoldirmoq", pos: 'verb', deck: 'Unit 17', example: 'dismiss an idea · fikrni rad etmoq' },
  { en: 'erupt', uz: 'otilib chiqmoq', pos: 'verb', deck: 'Unit 17', example: 'volcano erupts · vulqon otilmoqda' },
  { en: 'fate', uz: 'taqdir, qismat', pos: 'noun', deck: 'Unit 17', example: 'twist of fate · taqdir burilishi' },
  { en: 'lava', uz: 'lava', pos: 'noun', deck: 'Unit 17', example: 'hot lava flows · qaynoq lava oqmoqda' },
  { en: 'miserable', uz: "g'amgin, xafa", pos: 'adj', deck: 'Unit 17', example: 'feel miserable · juda g‘amgin bo‘lmoq' },
  { en: 'navigate', uz: 'boshqarmoq', pos: 'verb', deck: 'Unit 17', example: 'navigate a ship · kemani boshqarmoq' },
  { en: 'originate', uz: "paydo bo'lmoq, vujudga kelmoq", pos: 'verb', deck: 'Unit 17', example: 'originate from · dan kelib chiqmoq' },
  { en: 'remainder', uz: 'qolgan, qoldiq', pos: 'noun', deck: 'Unit 17', example: 'the remainder of day · kunning qolgani' },
  { en: 'retrieve', uz: 'topmoq, qaytarib olmoq', pos: 'verb', deck: 'Unit 17', example: 'retrieve lost file · yo‘qolgan faylni tiklash' },
  { en: 'shallow', uz: 'sayoz', pos: 'adj', deck: 'Unit 17', example: 'shallow water · sayoz suv' },
  { en: 'slope', uz: 'qiyalik, nishab', pos: 'noun', deck: 'Unit 17', example: 'steep slope · tik qiyalik' },
  { en: 'span', uz: 'davom etmoq', pos: 'verb', deck: 'Unit 17', example: 'span across years · yillar davom etmoq' },
  { en: 'superstition', uz: 'irim-sirim', pos: 'noun', deck: 'Unit 17', example: 'old superstition · eski irim-sirim' },
  { en: 'sympathy', uz: 'achinish', pos: 'noun', deck: 'Unit 17', example: 'express sympathy · hamdardlik bildirmoq' },
  { en: 'vibrate', uz: 'tebranmoq, titramoq', pos: 'verb', deck: 'Unit 17', example: 'phone vibrates · telefon titrayapti' },
  { en: 'wander', uz: 'aylanib yurmoq', pos: 'verb', deck: 'Unit 17', example: 'wander the streets · ko‘chalarni aylanmoq' },

  // Unit 18 (Rasm 2 — 20 words)
  { en: 'armor', uz: 'sovut', pos: 'noun', deck: 'Unit 18', example: "knight's armor · ritsar sovuti" },
  { en: 'blaze', uz: 'alanga olmoq', pos: 'verb', deck: 'Unit 18', example: 'fire began to blaze · olov alanga oldi' },
  { en: 'boom', uz: 'baland ovoz chiqarmoq', pos: 'verb', deck: 'Unit 18', example: 'thunder booms · momaqaldiroq gumburladi' },
  { en: 'cliff', uz: 'tik qoya', pos: 'noun', deck: 'Unit 18', example: 'edge of cliff · tik qoya cheti' },
  { en: 'flame', uz: 'alanga, olov', pos: 'noun', deck: 'Unit 18', example: 'bright flame · yorqin alanga' },
  { en: 'independence', uz: 'mustaqillik, ozodlik', pos: 'noun', deck: 'Unit 18', example: 'Independence Day · Mustaqillik kuni' },
  { en: 'invasion', uz: 'istilo', pos: 'noun', deck: 'Unit 18', example: 'foreign invasion · tashqi istilo' },
  { en: 'knight', uz: 'ritsar', pos: 'noun', deck: 'Unit 18', example: 'brave knight · jasur ritsar' },
  { en: 'lightning', uz: 'chaqmoq, yashin', pos: 'noun', deck: 'Unit 18', example: 'flash of lightning · chaqmoq chaqnashi' },
  { en: 'rebel', uz: 'isyonchi', pos: 'noun', deck: 'Unit 18', example: 'rebel army · isyonchi qo‘shin' },
  { en: 'retreat', uz: 'chekinmoq', pos: 'verb', deck: 'Unit 18', example: 'forces retreat · qo‘shin chekindi' },
  { en: 'revolution', uz: 'inqilob', pos: 'noun', deck: 'Unit 18', example: 'industrial revolution · sanoat inqilobi' },
  { en: 'spear', uz: 'nayza', pos: 'noun', deck: 'Unit 18', example: 'sharp spear · o‘tkir nayza' },
  { en: 'steep', uz: 'tik', pos: 'adj', deck: 'Unit 18', example: 'steep mountain · tik tog‘' },
  { en: 'summit', uz: "cho'qqi", pos: 'noun', deck: 'Unit 18', example: 'mountain summit · tog‘ cho‘qqisi' },
  { en: 'thunder', uz: 'momaqaldiroq ovozi', pos: 'noun', deck: 'Unit 18', example: 'roar of thunder · momaqaldiroq ovozi' },
  { en: 'troops', uz: "qo'shin", pos: 'noun', deck: 'Unit 18', example: 'send troops · qo‘shin yubormoq' },
  { en: 'warrior', uz: 'jangchi', pos: 'noun', deck: 'Unit 18', example: 'ancient warrior · qadimgi jangchi' },
  { en: 'withdraw', uz: 'chekinmoq', pos: 'verb', deck: 'Unit 18', example: 'withdraw troops · qo‘shinni olib chiqmoq' },
  { en: 'yield', uz: 'yon bermoq', pos: 'verb', deck: 'Unit 18', example: 'never yield · aslo yon berma' },
];

export function buildUnits17To18Cards(now: number = Date.now()): WordCard[] {
  return UNITS_17_TO_18_WORDS.map((item, idx) => ({
    id: `u1718-${item.deck.toLowerCase().replace(/\s+/g, '')}-${idx}-${item.en}`,
    en: item.en,
    uz: item.uz,
    pos: item.pos,
    deck: item.deck,
    example: item.example,
    stage: 0,
    nextReviewAt: now + idx,
    createdAt: now,
    correctCount: 0,
    wrongCount: 0,
    recentDistractors: [],
    difficultyScore: 0,
  }));
}
