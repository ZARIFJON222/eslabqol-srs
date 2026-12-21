import type { DailyStats, WordCard } from '../types';
import { buildUnits21To24Cards, isUnit21To24Card, UNITS_21_TO_24_WORDS } from '../data/units21to24';

const CARDS_KEY = 'eslabqol_cards_v1';
const SAFE_BACKUP_KEY = 'eslabqol_safe_backup_v1';
const STATS_KEY = 'eslabqol_stats_v1';
const UNITS_21_24_MIGRATION_KEY = 'eslabqol_units21_24_sync_v1';
const CLOUD_WIPE_PENDING_KEY = 'eslabqol_pending_cloud_wipe_v2124';
const UNIT_ROUNDS_KEY = 'eslabqol_unit_rounds_v1';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isCloudWipePending(): boolean {
  try {
    return localStorage.getItem(CLOUD_WIPE_PENDING_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearCloudWipePending(): void {
  try {
    localStorage.removeItem(CLOUD_WIPE_PENDING_KEY);
  } catch {
    // ignore
  }
}

export function loadUnitRounds(): Record<string, number> {
  try {
    const raw = localStorage.getItem(UNIT_ROUNDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed as Record<string, number>;
    }
  } catch {
    // ignore
  }
  return {};
}

export function saveUnitRound(unitName: string, rounds: number): Record<string, number> {
  const map = loadUnitRounds();
  map[unitName] = rounds;
  try {
    localStorage.setItem(UNIT_ROUNDS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
  return map;
}

function mergeWithUnits21To24(existing: WordCard[]): WordCard[] {
  const seed = buildUnits21To24Cards();
  const byId = new Map<string, WordCard>();
  const exMap = new Map(UNITS_21_TO_24_WORDS.map((w) => [w.id, w.example]));

  for (const c of existing) {
    if (!isUnit21To24Card(c)) continue;
    byId.set(c.id, !c.example && exMap.has(c.id) ? { ...c, example: exMap.get(c.id) } : c);
  }
  for (const s of seed) {
    if (!byId.has(s.id)) {
      byId.set(s.id, s);
    }
  }
  return Array.from(byId.values());
}

export function loadCards(): WordCard[] {
  try {
    if (!localStorage.getItem(UNITS_21_24_MIGRATION_KEY)) {
      let existing: WordCard[] = [];
      const prevRaw = localStorage.getItem(CARDS_KEY) || localStorage.getItem(SAFE_BACKUP_KEY);
      if (prevRaw) {
        try {
          const parsed = JSON.parse(prevRaw);
          if (Array.isArray(parsed)) existing = parsed as WordCard[];
        } catch {
          // ignore
        }
      }
      const next = mergeWithUnits21To24(existing);
      localStorage.setItem(CARDS_KEY, JSON.stringify(next));
      localStorage.setItem(SAFE_BACKUP_KEY, JSON.stringify(next));
      localStorage.setItem(CLOUD_WIPE_PENDING_KEY, '1');
      localStorage.setItem(UNITS_21_24_MIGRATION_KEY, '1');
      return next;
    }

    const raw = localStorage.getItem(CARDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return mergeWithUnits21To24(parsed as WordCard[]);
      }
    }
    // Fallback to safe backup if main key was somehow cleared
    const safeRaw = localStorage.getItem(SAFE_BACKUP_KEY);
    if (safeRaw) {
      const safeParsed = JSON.parse(safeRaw);
      if (Array.isArray(safeParsed)) return mergeWithUnits21To24(safeParsed as WordCard[]);
    }
    return buildUnits21To24Cards();
  } catch {
    return buildUnits21To24Cards();
  }
}

export function saveCards(cards: WordCard[]): void {
  try {
    localStorage.setItem(CARDS_KEY, JSON.stringify(cards));
    // Always preserve the last non-empty snapshot locally as a safety net
    if (cards.length > 0) {
      localStorage.setItem(SAFE_BACKUP_KEY, JSON.stringify(cards));
    }
  } catch {
    // storage quota ignored
  }
}

export function loadStats(): DailyStats {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) {
      return {
        todayKey: today,
        reviewedToday: 0,
        correctToday: 0,
        streakDays: 0,
        lastActiveKey: '',
      };
    }
    const parsed = JSON.parse(raw) as DailyStats;
    if (parsed.todayKey !== today) {
      return {
        ...parsed,
        todayKey: today,
        reviewedToday: 0,
        correctToday: 0,
      };
    }
    return parsed;
  } catch {
    return {
      todayKey: today,
      reviewedToday: 0,
      correctToday: 0,
      streakDays: 0,
      lastActiveKey: '',
    };
  }
}

export function recordReviewStat(prev: DailyStats, isCorrect: boolean): DailyStats {
  const today = getTodayKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getTodayKey(yesterdayDate);

  let streakDays = prev.streakDays;
  if (prev.lastActiveKey !== today) {
    if (prev.lastActiveKey === yesterday) {
      streakDays = prev.streakDays + 1;
    } else {
      streakDays = 1;
    }
  }

  const next: DailyStats = {
    todayKey: today,
    reviewedToday: prev.todayKey === today ? prev.reviewedToday + 1 : 1,
    correctToday:
      (prev.todayKey === today ? prev.correctToday : 0) + (isCorrect ? 1 : 0),
    streakDays,
    lastActiveKey: today,
  };

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function exportBackupJson(cards: WordCard[], stats: DailyStats): void {
  const payload = {
    app: 'EslabQol',
    version: 1,
    exportedAt: new Date().toISOString(),
    cards,
    stats,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eslabqol-zaxira-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseBackupJson(text: string): WordCard[] | null {
  try {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.cards;
    if (!Array.isArray(list)) return null;
    return list.filter(
      (item): item is WordCard =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.en === 'string' &&
        typeof item.uz === 'string'
    );
  } catch {
    return null;
  }
}
