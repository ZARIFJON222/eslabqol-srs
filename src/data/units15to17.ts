import type { PartOfSpeech, WordCard } from '../types';

export interface SeedWordEntry {
  en: string;
  uz: string;
  pos: PartOfSpeech;
  deck: string;
  example: string;
}

export const UNITS_15_TO_17_WORDS: SeedWordEntry[] = [
  // Unit 15 (Rasm 1)
  { en: 'affair', uz: 'marosim, voqea', pos: 'noun', deck: 'Unit 15', example: 'family affair · oilaviy tadbir' },
  { en: 'assembly', uz: 'assambleya', pos: 'noun', deck: 'Unit 15', example: 'school assembly · maktab yig‘ilishi' },
  { en: 'bless', uz: 'duo qilmoq', pos: 'verb', deck: 'Unit 15', example: 'God bless you · Xudo asrasin' },
  { en: 'cereal', uz: 'boshoqli taom', pos: 'noun', deck: 'Unit 15', example: 'morning cereal · ertalabki bo‘tqa' },
  { en: 'cheerful', uz: 'xursand, quvnoq', pos: 'adj', deck: 'Unit 15', example: 'cheerful smile · quvnoq tabassum' },
  { en: 'diameter', uz: 'diametr', pos: 'noun', deck: 'Unit 15', example: 'circle diameter · aylana diametri' },
  { en: 'exploit', uz: 'ekspluatatsiya qilmoq, foydalanmoq', pos: 'verb', deck: 'Unit 15', example: 'exploit resources · resursdan foydalanmoq' },
  { en: 'famine', uz: 'ocharchilik', pos: 'noun', deck: 'Unit 15', example: 'severe famine · qattiq ocharchilik' },
  { en: 'harvest', uz: "hosil, o'rim", pos: 'noun', deck: 'Unit 15', example: 'autumn harvest · kuzgi hosil' },
  { en: 'merry', uz: 'shod, xursand', pos: 'adj', deck: 'Unit 15', example: 'merry holiday · shod bayram' },
  { en: 'nut', uz: "yong'oq", pos: 'noun', deck: 'Unit 15', example: 'crack a nut · yong‘oq chaqmoq' },
  { en: 'pardon', uz: 'kechirmoq', pos: 'verb', deck: 'Unit 15', example: 'pardon me · meni kechiring' },
  { en: 'pharaoh', uz: "fir'avn", pos: 'noun', deck: 'Unit 15', example: 'Egyptian pharaoh · Misr fir’avni' },
  { en: 'ripe', uz: 'pishgan, yetilgan', pos: 'adj', deck: 'Unit 15', example: 'ripe apple · pishgan olma' },
  { en: 'roast', uz: 'kabob qilmoq', pos: 'verb', deck: 'Unit 15', example: 'roast meat · go‘sht qovurmoq' },
  { en: 'routine', uz: 'belgilangan tartib', pos: 'noun', deck: 'Unit 15', example: 'daily routine · kun tartibi' },
  { en: 'scheme', uz: 'loyiha, reja', pos: 'noun', deck: 'Unit 15', example: 'secret scheme · maxfiy reja' },
  { en: 'slim', uz: 'ingichka, yupqa', pos: 'adj', deck: 'Unit 15', example: 'slim book · yupqa kitob' },
  { en: 'stove', uz: 'pech, pechka', pos: 'noun', deck: 'Unit 15', example: 'hot stove · issiq pechka' },
  { en: 'theft', uz: "o'g'irlik", pos: 'noun', deck: 'Unit 15', example: 'car theft · mashina o‘g‘irligi' },

  // Unit 16 (Rasm 2)
  { en: 'adolescent', uz: "o'spirin", pos: 'noun', deck: 'Unit 16', example: 'young adolescent · yosh o‘spirin' },
  { en: 'aptitude', uz: "tug'ma iqtidor", pos: 'noun', deck: 'Unit 16', example: 'aptitude for math · matematikaga iqtidor' },
  { en: 'compliment', uz: 'maqtamoq', pos: 'verb', deck: 'Unit 16', example: 'pay a compliment · maqtov aytmoq' },
  { en: 'hinder', uz: "to'sqinlik qilmoq", pos: 'verb', deck: 'Unit 16', example: 'hinder progress · rivojga to‘sqinlik' },
  { en: 'journalism', uz: 'jurnalistika', pos: 'noun', deck: 'Unit 16', example: 'study journalism · jurnalistikani o‘qimoq' },
  { en: 'jury', uz: "sud hay'ati", pos: 'noun', deck: 'Unit 16', example: 'jury decision · sud hay’ati qarori' },
  { en: 'justice', uz: 'adolat', pos: 'noun', deck: 'Unit 16', example: 'seek justice · adolat izlamoq' },
  { en: 'liberty', uz: 'ozodlik', pos: 'noun', deck: 'Unit 16', example: 'Statue of Liberty · Ozodlik haykali' },
  { en: 'literary', uz: 'adabiyotga oid', pos: 'adj', deck: 'Unit 16', example: 'literary work · adabiy asar' },
  { en: 'pharmacy', uz: 'dorixona', pos: 'noun', deck: 'Unit 16', example: 'buy at pharmacy · dorixonadan olmoq' },
  { en: 'pill', uz: 'hapdori', pos: 'noun', deck: 'Unit 16', example: 'take a pill · dori ichmoq' },
  { en: 'presume', uz: "deb o'ylamoq", pos: 'verb', deck: 'Unit 16', example: 'I presume so · shunday deb o‘ylayman' },
  { en: 'privacy', uz: "yolg'izlik, xolilik", pos: 'noun', deck: 'Unit 16', example: 'protect privacy · shaxsiy hayotni asrash' },
  { en: 'punishment', uz: 'jazo', pos: 'noun', deck: 'Unit 16', example: 'strict punishment · qattiq jazo' },
  { en: 'sensible', uz: 'aqlli, mulohazali', pos: 'adj', deck: 'Unit 16', example: 'sensible choice · aqlli tanlov' },
  { en: 'slice', uz: "burda, bo'lak", pos: 'noun', deck: 'Unit 16', example: 'slice of bread · bir bo‘lak non' },
  { en: 'sorrow', uz: "qayg'u, g'am", pos: 'noun', deck: 'Unit 16', example: 'deep sorrow · chuqur qayg‘u' },
  { en: 'straw', uz: 'naycha', pos: 'noun', deck: 'Unit 16', example: 'drink with straw · naychada ichmoq' },
  { en: 'swell', uz: 'kattalashmoq', pos: 'verb', deck: 'Unit 16', example: 'ankle began to swell · oyoq shishib ketdi' },
  { en: 'tidy', uz: 'tartibli', pos: 'adj', deck: 'Unit 16', example: 'tidy room · ozoda, tartibli xona' },

  // Unit 17 (Rasm 3)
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
];

export function buildUnits15To17Cards(now: number = Date.now()): WordCard[] {
  return UNITS_15_TO_17_WORDS.map((item, idx) => ({
    id: `u1517-${item.deck.toLowerCase().replace(/\s+/g, '')}-${idx}-${item.en}`,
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
