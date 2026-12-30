"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  DEFAULT_PREFERENCES,
  applyTheme,
  getPreferencesServerSnapshot,
  getPreferencesSnapshot,
  persistPreferences,
  subscribePreferences,
  type Preferences,
} from "@/lib/preferences";

interface PreferencesContextValue {
  preferences: Preferences;
  hydrated: boolean;
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const emptySubscribe = () => () => {};

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getPreferencesServerSnapshot,
  );
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    applyTheme(preferences.theme);
  }, [preferences.theme]);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    persistPreferences({ ...getPreferencesSnapshot(), ...patch });
  }, []);

  const resetPreferences = useCallback(() => {
    persistPreferences({ ...DEFAULT_PREFERENCES });
  }, []);

  const value = useMemo(
    () => ({ preferences, hydrated, updatePreferences, resetPreferences }),
    [preferences, hydrated, updatePreferences, resetPreferences],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences debe usarse dentro de PreferencesProvider.");
  }
  return context;
}
