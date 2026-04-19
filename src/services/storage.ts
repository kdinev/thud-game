// LocalStorage persistence service

const STORAGE_PREFIX = 'thud_';

function getKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(getKey(key), JSON.stringify(value));
  } catch {
    console.warn('Failed to save to localStorage');
  }
}

export function loadFromStorage<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(getKey(key));
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

export function removeFromStorage(key: string): void {
  localStorage.removeItem(getKey(key));
}

// Storage keys
export const STORAGE_KEYS = {
  USER: 'current_user',
  MATCHES: 'matches',
  LOBBIES: 'lobbies',
} as const;
