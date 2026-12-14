import type { DailyStats, WordCard } from '../types';
import { buildUnits17To18Cards, UNITS_17_TO_18_WORDS } from '../data/units17to18';

const CARDS_KEY = 'eslabqol_cards_v1';
const SAFE_BACKUP_KEY = 'eslabqol_safe_backup_v1';
const STATS_KEY = 'eslabqol_stats_v1';
const UNITS_17_18_MIGRATION_KEY = 'eslabqol_units17_18_reset_v1';
const CLOUD_WIPE_PENDING_KEY = 'eslabqol_pending_cloud_wipe_v1718';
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

export function loadCards(): WordCard[] {
  try {
    if (!localStorage.getItem(UNITS_17_18_MIGRATION_KEY)) {
      const fresh = buildUnits17To18Cards();
      localStorage.setItem(CARDS_KEY, JSON.stringify(fresh));
      localStorage.setItem(SAFE_BACKUP_KEY, JSON.stringify(fresh));
      localStorage.setItem(UNIT_ROUNDS_KEY, JSON.stringify({}));
      localStorage.setItem(CLOUD_WIPE_PENDING_KEY, '1');
      localStorage.setItem(UNITS_17_18_MIGRATION_KEY, '1');
      return fresh;
    }

    const raw = localStorage.getItem(CARDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const exMap = new Map(UNITS_17_TO_18_WORDS.map((w) => [w.en, w.example]));
        return (parsed as WordCard[]).map((c) =>
          !c.example && exMap.has(c.en) ? { ...c, example: exMap.get(c.en) } : c
        );
      }
    }
    // Fallback to safe backup if main key was somehow cleared
    const safeRaw = localStorage.getItem(SAFE_BACKUP_KEY);
    if (safeRaw) {
      const safeParsed = JSON.parse(safeRaw);
      if (Array.isArray(safeParsed)) return safeParsed as WordCard[];
    }
    return [];
  } catch {
    return [];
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
