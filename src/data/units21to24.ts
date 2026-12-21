import type { PartOfSpeech, WordCard } from '../types';

export interface SeedWordEntry {
  id: string;
  en: string;
  uz: string;
  pos: PartOfSpeech;
  deck: 'Unit 21' | 'Unit 22' | 'Unit 23' | 'Unit 24';
  example: string;
}

export const ALLOWED_UNITS = ['Unit 21', 'Unit 22', 'Unit 23', 'Unit 24'] as const;

export function isUnit21To24Card(card: WordCard): boolean {
  return (
    card.deck === 'Unit 21' ||
    card.deck === 'Unit 22' ||
    card.deck === 'Unit 23' ||
    card.deck === 'Unit 24'
  );
}

export const UNITS_21_TO_24_WORDS: SeedWordEntry[] = [
  // Unit 21 (20 words — existing IDs preserved for Firebase progress sync)
  { id: 'u21-1797583222079-0', en: 'accustomed', uz: 'odatlangan, o‘rgangan', pos: 'adj', deck: 'Unit 21', example: 'accustomed to heat · issiqqa o‘rgangan' },
  { id: 'u21-1797583222079-1', en: 'affirm', uz: 'tasdiqlamoq', pos: 'verb', deck: 'Unit 21', example: 'affirm a decision · qarorni tasdiqlamoq' },
  { id: 'u21-1797583222079-2', en: 'astonished', uz: 'hayratda qolgan', pos: 'adj', deck: 'Unit 21', example: 'astonished by news · yangilikdan hayratda' },
  { id: 'u21-1797583222079-3', en: 'bang', uz: 'dang‘illatmoq', pos: 'verb', deck: 'Unit 21', example: 'bang the door · eshikni qattiq yopmoq' },
  { id: 'u21-1797583222079-4', en: 'clan', uz: 'urug‘-aymoq', pos: 'noun', deck: 'Unit 21', example: 'ancient clan · qadimgi urug‘' },
  { id: 'u21-1797583222079-5', en: 'dim', uz: 'xira, nursiz', pos: 'adj', deck: 'Unit 21', example: 'dim light · xira chiroq' },
  { id: 'u21-1797583222079-6', en: 'emphasis', uz: 'alohida e’tibor', pos: 'noun', deck: 'Unit 21', example: 'put emphasis on · urg‘u bermoq' },
  { id: 'u21-1797583222079-7', en: 'fable', uz: 'masal', pos: 'noun', deck: 'Unit 21', example: 'read a fable · masal o‘qimoq' },
  { id: 'u21-1797583222079-8', en: 'feast', uz: 'ziyofat', pos: 'noun', deck: 'Unit 21', example: 'wedding feast · to‘y ziyofati' },
  { id: 'u21-1797583222079-9', en: 'glow', uz: 'nur sochmoq', pos: 'verb', deck: 'Unit 21', example: 'stars glow · yulduzlar porlaydi' },
  { id: 'u21-1797583222079-10', en: 'hollow', uz: 'kavak, g‘ovak', pos: 'adj', deck: 'Unit 21', example: 'hollow tree · ichi bo‘sh daraxt' },
  { id: 'u21-1797583222079-11', en: 'instinct', uz: 'instinkt', pos: 'noun', deck: 'Unit 21', example: 'trust instinct · instinktga ishonmoq' },
  { id: 'u21-1797583222079-12', en: 'joint', uz: 'bo‘g‘im', pos: 'noun', deck: 'Unit 21', example: 'knee joint · tizza bo‘g‘imi' },
  { id: 'u21-1797583222079-13', en: 'leak', uz: 'sizib chiqmoq', pos: 'verb', deck: 'Unit 21', example: 'water leaks · suv sizib chiqyapti' },
  { id: 'u21-1797583222079-14', en: 'physician', uz: 'doktor', pos: 'noun', deck: 'Unit 21', example: 'family physician · oilaviy shifokor' },
  { id: 'u21-1797583222079-15', en: 'sacrifice', uz: 'fido qilmoq', pos: 'verb', deck: 'Unit 21', example: 'sacrifice time · vaqtni fido qilmoq' },
  { id: 'u21-1797583222079-16', en: 'stiff', uz: 'qattiq, egilmaydigan', pos: 'adj', deck: 'Unit 21', example: 'stiff neck · qotib qolgan bo‘yin' },
  { id: 'u21-1797583222079-17', en: 'stroke', uz: 'silamoq', pos: 'verb', deck: 'Unit 21', example: 'stroke a cat · mushukni silamoq' },
  { id: 'u21-1797583222079-18', en: 'tragic', uz: 'fojiali', pos: 'adj', deck: 'Unit 21', example: 'tragic event · fojiali voqea' },
  { id: 'u21-1797583222079-19', en: 'tune', uz: 'kuy', pos: 'noun', deck: 'Unit 21', example: 'catchy tune · yoqimli kuy' },

  // Unit 22 (20 words — existing IDs preserved for Firebase progress sync)
  { id: 'u22-1797583222079-0', en: 'accommodate', uz: 'joy bilan ta’minlamoq', pos: 'verb', deck: 'Unit 22', example: 'accommodate guests · mehmonlarga joy bermoq' },
  { id: 'u22-1797583222079-1', en: 'circus', uz: 'sirk', pos: 'noun', deck: 'Unit 22', example: 'go to the circus · sirkka bormoq' },
  { id: 'u22-1797583222079-2', en: 'coincide', uz: 'bir vaqtda sodir bo‘lmoq', pos: 'verb', deck: 'Unit 22', example: 'dates coincide · sanalar to‘g‘ri keldi' },
  { id: 'u22-1797583222079-3', en: 'commission', uz: 'topshiriq bermoq', pos: 'verb', deck: 'Unit 22', example: 'commission a painting · rasm buyurtma qilmoq' },
  { id: 'u22-1797583222079-4', en: 'dose', uz: 'doza', pos: 'noun', deck: 'Unit 22', example: 'small dose · kichik doza' },
  { id: 'u22-1797583222079-5', en: 'dye', uz: 'bo‘yamoq', pos: 'verb', deck: 'Unit 22', example: 'dye hair · sochni bo‘yamoq' },
  { id: 'u22-1797583222079-6', en: 'extent', uz: 'daraja', pos: 'noun', deck: 'Unit 22', example: 'to some extent · ma’lum darajada' },
  { id: 'u22-1797583222079-7', en: 'gender', uz: 'jins', pos: 'noun', deck: 'Unit 22', example: 'equal gender · teng jins' },
  { id: 'u22-1797583222079-8', en: 'headline', uz: 'sarlavha', pos: 'noun', deck: 'Unit 22', example: 'news headline · yangilik sarlavhasi' },
  { id: 'u22-1797583222079-9', en: 'informal', uz: 'norasmiy', pos: 'adj', deck: 'Unit 22', example: 'informal meeting · norasmiy uchrashuv' },
  { id: 'u22-1797583222079-10', en: 'inquire', uz: 'so‘ramoq', pos: 'verb', deck: 'Unit 22', example: 'inquire about price · narxini so‘ramoq' },
  { id: 'u22-1797583222079-11', en: 'messenger', uz: 'xabarchi', pos: 'noun', deck: 'Unit 22', example: 'fast messenger · tezkor xabarchi' },
  { id: 'u22-1797583222079-12', en: 'peer', uz: 'diqqat bilan qaramoq', pos: 'verb', deck: 'Unit 22', example: 'peer into darkness · qorong‘iga tikilmoq' },
  { id: 'u22-1797583222079-13', en: 'portrait', uz: 'portret', pos: 'noun', deck: 'Unit 22', example: 'family portrait · oilaviy portret' },
  { id: 'u22-1797583222079-14', en: 'pose', uz: 'qimirlamay turmoq', pos: 'verb', deck: 'Unit 22', example: 'pose for photo · rasmga tushmoq' },
  { id: 'u22-1797583222079-15', en: 'ranch', uz: 'ferma', pos: 'noun', deck: 'Unit 22', example: 'horse ranch · ot fermasi' },
  { id: 'u22-1797583222079-16', en: 'steer', uz: 'boshqarmoq', pos: 'verb', deck: 'Unit 22', example: 'steer a car · mashinani boshqarmoq' },
  { id: 'u22-1797583222079-17', en: 'stripe', uz: 'chiziq', pos: 'noun', deck: 'Unit 22', example: 'zebra stripe · zebra chizig‘i' },
  { id: 'u22-1797583222079-18', en: 'tame', uz: 'qo‘lga o‘rgangan', pos: 'adj', deck: 'Unit 22', example: 'tame animal · qo‘lga o‘rgatilgan hayvon' },
  { id: 'u22-1797583222079-19', en: 'tempt', uz: 'undamoq', pos: 'verb', deck: 'Unit 22', example: 'tempt with offer · taklif bilan undamoq' },

  // Unit 23 (Rasm 1 — 20 words)
  { id: 'u23-0-aborigine', en: 'Aborigine', uz: 'aborigen', pos: 'noun', deck: 'Unit 23', example: 'Australian Aborigine · Avstraliya aborigeni' },
  { id: 'u23-1-ban', en: 'ban', uz: 'taqiqlamoq', pos: 'verb', deck: 'Unit 23', example: 'ban smoking · chekishni taqiqlamoq' },
  { id: 'u23-2-cautious', en: 'cautious', uz: 'ehtiyotkor', pos: 'adj', deck: 'Unit 23', example: 'be cautious · ehtiyotkor bo‘lmoq' },
  { id: 'u23-3-confess', en: 'confess', uz: 'tan olmoq', pos: 'verb', deck: 'Unit 23', example: 'confess a mistake · xatoni tan olmoq' },
  { id: 'u23-4-cottage', en: 'cottage', uz: 'qishloq uyi, kotedj', pos: 'noun', deck: 'Unit 23', example: 'cozy cottage · shinam qishloq uyi' },
  { id: 'u23-5-daytime', en: 'daytime', uz: 'kunduz kuni', pos: 'noun', deck: 'Unit 23', example: 'in the daytime · kunduz kunlari' },
  { id: 'u23-6-desperate', en: 'desperate', uz: 'ilojsiz', pos: 'adj', deck: 'Unit 23', example: 'desperate attempt · ilojsiz urinish' },
  { id: 'u23-7-fade', en: 'fade', uz: 'rangini yo‘qotmoq', pos: 'verb', deck: 'Unit 23', example: 'colors fade · ranglar o‘chib ketmoqda' },
  { id: 'u23-8-fierce', en: 'fierce', uz: 'yirtqich, vahshiy', pos: 'adj', deck: 'Unit 23', example: 'fierce lion · vahshiy sher' },
  { id: 'u23-9-gamble', en: 'gamble', uz: 'qimor o‘ynamoq', pos: 'verb', deck: 'Unit 23', example: 'gamble money · pulga qimor o‘ynamoq' },
  { id: 'u23-10-lawn', en: 'lawn', uz: 'maysazor', pos: 'noun', deck: 'Unit 23', example: 'green lawn · yashil maysazor' },
  { id: 'u23-11-mow', en: 'mow', uz: 'o‘t o‘rmoq', pos: 'verb', deck: 'Unit 23', example: 'mow the lawn · maysazorni o‘rmoq' },
  { id: 'u23-12-outlaw', en: 'outlaw', uz: 'jinoyatchi, qidiruvdagi shaxs', pos: 'noun', deck: 'Unit 23', example: 'wanted outlaw · qidiruvdagi jinoyatchi' },
  { id: 'u23-13-prospect', en: 'prospect', uz: 'imkoniyat, ehtimol', pos: 'noun', deck: 'Unit 23', example: 'bright prospect · yorqin istiqbol' },
  { id: 'u23-14-purse', en: 'purse', uz: 'karmon', pos: 'noun', deck: 'Unit 23', example: 'leather purse · charm karmon' },
  { id: 'u23-15-rod', en: 'rod', uz: 'tayoq, qarmoq', pos: 'noun', deck: 'Unit 23', example: 'fishing rod · baliq qarmog‘i' },
  { id: 'u23-16-seldom', en: 'seldom', uz: 'kamdan-kam', pos: 'adv', deck: 'Unit 23', example: 'seldom visits · kamdan-kam keladi' },
  { id: 'u23-17-shave', en: 'shave', uz: 'soqol olmoq', pos: 'verb', deck: 'Unit 23', example: 'shave every morning · har tong soqol olmoq' },
  { id: 'u23-18-terrified', en: 'terrified', uz: 'juda qo‘rqqan', pos: 'adj', deck: 'Unit 23', example: 'terrified of heights · balandlikdan juda qo‘rqqan' },
  { id: 'u23-19-wizard', en: 'wizard', uz: 'sehrgar', pos: 'noun', deck: 'Unit 23', example: 'wise wizard · dono sehrgar' },

  // Unit 24 (Rasm 2 — 20 words)
  { id: 'u24-0-baggage', en: 'baggage', uz: 'yuk', pos: 'noun', deck: 'Unit 24', example: 'heavy baggage · og‘ir yuk' },
  { id: 'u24-1-bulb', en: 'bulb', uz: 'lampochka', pos: 'noun', deck: 'Unit 24', example: 'light bulb · elektr lampochka' },
  { id: 'u24-2-bundle', en: 'bundle', uz: 'dasta', pos: 'noun', deck: 'Unit 24', example: 'bundle of sticks · tayoqlar dastasi' },
  { id: 'u24-3-cattle', en: 'cattle', uz: 'chorva mollari', pos: 'noun', deck: 'Unit 24', example: 'raise cattle · chorva boqmoq' },
  { id: 'u24-4-flee', en: 'flee', uz: 'qochmoq', pos: 'verb', deck: 'Unit 24', example: 'flee the city · shahardan qochmoq' },
  { id: 'u24-5-graze', en: 'graze', uz: 'o‘t yemoq', pos: 'verb', deck: 'Unit 24', example: 'cows graze · sigirlar o‘t yemoqda' },
  { id: 'u24-6-greed', en: 'greed', uz: 'ochko‘zlik', pos: 'noun', deck: 'Unit 24', example: 'blinded by greed · ochko‘zlikdan ko‘zi ko‘r' },
  { id: 'u24-7-herd', en: 'herd', uz: 'poda', pos: 'noun', deck: 'Unit 24', example: 'herd of sheep · qo‘y podasi' },
  { id: 'u24-8-initiate', en: 'initiate', uz: 'boshlamoq', pos: 'verb', deck: 'Unit 24', example: 'initiate a project · loyihani boshlamoq' },
  { id: 'u24-9-lane', en: 'lane', uz: 'yo‘lak', pos: 'noun', deck: 'Unit 24', example: 'narrow lane · tor yo‘lak' },
  { id: 'u24-10-nerve', en: 'nerve', uz: 'jasorat', pos: 'noun', deck: 'Unit 24', example: 'have the nerve · jur’at qilmoq' },
  { id: 'u24-11-optimist', en: 'optimist', uz: 'optimist', pos: 'noun', deck: 'Unit 24', example: 'true optimist · haqiqiy optimist' },
  { id: 'u24-12-parade', en: 'parade', uz: 'parad', pos: 'noun', deck: 'Unit 24', example: 'street parade · ko‘cha paradi' },
  { id: 'u24-13-pave', en: 'pave', uz: 'tosh yotqizmoq', pos: 'verb', deck: 'Unit 24', example: 'pave the road · yo‘lga tosh yotqizmoq' },
  { id: 'u24-14-phantom', en: 'phantom', uz: 'arvoh', pos: 'noun', deck: 'Unit 24', example: 'ghostly phantom · qo‘rqinchli arvoh' },
  { id: 'u24-15-portable', en: 'portable', uz: 'ko‘tarib yurishga qulay', pos: 'adj', deck: 'Unit 24', example: 'portable radio · ko‘tarma radio' },
  { id: 'u24-16-poster', en: 'poster', uz: 'plakat', pos: 'noun', deck: 'Unit 24', example: 'movie poster · film plakati' },
  { id: 'u24-17-scratch', en: 'scratch', uz: 'qashimoq', pos: 'verb', deck: 'Unit 24', example: 'scratch an itch · qichigan joyni qashimoq' },
  { id: 'u24-18-symphony', en: 'symphony', uz: 'simfoniya', pos: 'noun', deck: 'Unit 24', example: 'great symphony · buyuk simfoniya' },
  { id: 'u24-19-widow', en: 'widow', uz: 'beva', pos: 'noun', deck: 'Unit 24', example: 'kind widow · mehribon beva' },
];

export function buildUnits21To24Cards(now: number = Date.now()): WordCard[] {
  return UNITS_21_TO_24_WORDS.map((item, idx) => ({
    id: item.id,
    en: item.en,
    uz: item.uz,
    pos: item.pos,
    deck: item.deck,
    example: item.example,
    stage: 0,
    nextReviewAt: now + idx,
    createdAt: now + idx,
    correctCount: 0,
    wrongCount: 0,
    recentDistractors: [],
    difficultyScore: 20,
  }));
}
