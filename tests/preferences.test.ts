import { describe, expect, it } from "vitest";

import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  THEME_INIT_SCRIPT,
  applyTheme,
  loadPreferences,
  parsePreferences,
  savePreferences,
} from "@/lib/preferences";

function createMemoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
    dump() {
      return Object.fromEntries(data);
    },
  };
}

describe("preferencias", () => {
  it("devuelve los valores por defecto si no hay datos o son inválidos", () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("no es json")).toEqual(DEFAULT_PREFERENCES);
    expect(parsePreferences("null")).toEqual(DEFAULT_PREFERENCES);
    expect(
      parsePreferences(JSON.stringify({ theme: "neon", defaultPriority: "ya", compact: 1 })),
    ).toEqual(DEFAULT_PREFERENCES);
  });

  it("acepta combinaciones válidas y completa las que faltan", () => {
    expect(parsePreferences(JSON.stringify({ theme: "dark" }))).toEqual({
      ...DEFAULT_PREFERENCES,
      theme: "dark",
    });
    expect(
      parsePreferences(JSON.stringify({ theme: "light", defaultPriority: "alta", compact: true })),
    ).toEqual({ theme: "light", defaultPriority: "alta", compact: true });
  });

  it("guarda y recupera las preferencias del almacenamiento", () => {
    const storage = createMemoryStorage();
    const preferences = { theme: "dark", defaultPriority: "baja", compact: true } as const;

    savePreferences(preferences, storage);

    expect(storage.dump()[PREFERENCES_STORAGE_KEY]).toContain('"theme":"dark"');
    expect(loadPreferences(storage)).toEqual(preferences);
  });

  it("tolera un almacenamiento que falla", () => {
    const broken = {
      getItem() {
        throw new Error("bloqueado");
      },
      setItem() {
        throw new Error("bloqueado");
      },
    };
    expect(loadPreferences(broken)).toEqual(DEFAULT_PREFERENCES);
    expect(() => savePreferences(DEFAULT_PREFERENCES, broken)).not.toThrow();
    expect(loadPreferences(createMemoryStorage())).toEqual(DEFAULT_PREFERENCES);
  });

  it("aplica el tema al elemento raíz", () => {
    const root = document.createElement("div");
    applyTheme("dark", root);
    expect(root.dataset.theme).toBe("dark");
    applyTheme("light", root);
    expect(root.dataset.theme).toBe("light");
    applyTheme("system", root);
    expect(root.dataset.theme).toBeUndefined();
  });

  it("el script inicial lee la misma clave de almacenamiento", () => {
    expect(THEME_INIT_SCRIPT).toContain(PREFERENCES_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain("theme");
  });
});
