export interface SaveData {
  stars: Record<number, number>;
  best: Record<number, number>;
  howtoSeen: boolean;
  tutorialDone: boolean;
  muted: boolean;
}

const KEY = 'opendesk.save.v2';

const EMPTY: SaveData = { stars: {}, best: {}, howtoSeen: false, tutorialDone: false, muted: false };

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<SaveData>) };
  } catch {
    return { ...EMPTY };
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private mode – ignore */
  }
}
