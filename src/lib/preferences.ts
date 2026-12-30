import type { Priority } from "./types";

export const THEME_OPTIONS = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_OPTIONS)[number];

export interface Preferences {
  theme: ThemePreference;
  defaultPriority: Priority;
  compact: boolean;
}

export const PREFERENCES_STORAGE_KEY = "faro:preferences";

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "system",
  defaultPriority: "media",
  compact: false,
};

const PRIORITY_VALUES: readonly Priority[] = ["alta", "media", "baja"];

export function parsePreferences(raw: string | null | undefined): Preferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return { ...DEFAULT_PREFERENCES };
    const record = data as Record<string, unknown>;
    return {
      theme: THEME_OPTIONS.includes(record.theme as ThemePreference)
        ? (record.theme as ThemePreference)
        : DEFAULT_PREFERENCES.theme,
      defaultPriority: PRIORITY_VALUES.includes(record.defaultPriority as Priority)
        ? (record.defaultPriority as Priority)
        : DEFAULT_PREFERENCES.defaultPriority,
      compact: typeof record.compact === "boolean" ? record.compact : DEFAULT_PREFERENCES.compact,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function resolveStorage(
  storage: Pick<Storage, "getItem" | "setItem"> | undefined,
): Pick<Storage, "getItem" | "setItem"> | undefined {
  if (storage) return storage;
  if (typeof window === "undefined") return undefined;
  return window.localStorage;
}

export function loadPreferences(storage?: Pick<Storage, "getItem" | "setItem">): Preferences {
  const target = resolveStorage(storage);
  if (!target) return { ...DEFAULT_PREFERENCES };
  try {
    return parsePreferences(target.getItem(PREFERENCES_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(
  preferences: Preferences,
  storage?: Pick<Storage, "getItem" | "setItem">,
): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // El almacenamiento puede estar lleno o bloqueado; la demo sigue funcionando en memoria.
  }
}

export function applyTheme(
  theme: ThemePreference,
  root: HTMLElement | undefined = typeof document === "undefined"
    ? undefined
    : document.documentElement,
): void {
  if (!root) return;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
}

export const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(
  PREFERENCES_STORAGE_KEY,
)});if(!raw)return;var prefs=JSON.parse(raw);if(prefs&&(prefs.theme==="light"||prefs.theme==="dark")){document.documentElement.dataset.theme=prefs.theme;}}catch(error){}})();`;

let cachedRaw: string | null | undefined;
let cachedPreferences: Preferences = DEFAULT_PREFERENCES;
const preferenceListeners = new Set<() => void>();

function readRawPreferences(): string | null {
  try {
    return window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getPreferencesSnapshot(): Preferences {
  const raw = readRawPreferences();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPreferences = parsePreferences(raw);
  }
  return cachedPreferences;
}

export function getPreferencesServerSnapshot(): Preferences {
  return DEFAULT_PREFERENCES;
}

export function subscribePreferences(listener: () => void): () => void {
  preferenceListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PREFERENCES_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    preferenceListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function persistPreferences(next: Preferences): void {
  savePreferences(next);
  cachedRaw = readRawPreferences() ?? JSON.stringify(next);
  cachedPreferences = next;
  applyTheme(next.theme);
  for (const listener of preferenceListeners) listener();
}
