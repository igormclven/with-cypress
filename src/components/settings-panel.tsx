"use client";

import { PRIORITY_LABELS } from "@/lib/tasks";
import { PREFERENCES_STORAGE_KEY, type ThemePreference } from "@/lib/preferences";
import { PRIORITIES, type Priority } from "@/lib/types";

import { usePreferences } from "./preferences-provider";
import styles from "./settings-panel.module.css";

const THEME_CHOICES: readonly { value: ThemePreference; label: string; description: string }[] = [
  {
    value: "system",
    label: "Sistema",
    description: "Sigue la preferencia de tu dispositivo.",
  },
  {
    value: "light",
    label: "Claro",
    description: "Fondo cálido y texto oscuro.",
  },
  {
    value: "dark",
    label: "Oscuro",
    description: "Fondo profundo y texto claro.",
  },
];

export function SettingsPanel() {
  const { preferences, hydrated, updatePreferences, resetPreferences } = usePreferences();

  if (!hydrated) {
    return <output className={styles.loading}>Cargando preferencias…</output>;
  }

  return (
    <div className={styles.panel}>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Tema</legend>
        <div className={styles.themeGrid}>
          {THEME_CHOICES.map((choice) => (
            <label
              key={choice.value}
              className={styles.choice}
              htmlFor={`theme-${choice.value}`}
              aria-label={choice.label}
              data-selected={preferences.theme === choice.value ? "true" : undefined}
            >
              <input
                id={`theme-${choice.value}`}
                type="radio"
                name="theme"
                value={choice.value}
                checked={preferences.theme === choice.value}
                onChange={() => updatePreferences({ theme: choice.value })}
              />
              <span className={styles.choiceBody}>
                <span className={styles.choiceTitle}>{choice.label}</span>
                <span className={styles.choiceText}>{choice.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.group}>
        <label className="label" htmlFor="default-priority">
          Prioridad por defecto para nuevas tareas
        </label>
        <select
          id="default-priority"
          className="select"
          value={preferences.defaultPriority}
          onChange={(event) =>
            updatePreferences({ defaultPriority: event.target.value as Priority })
          }
        >
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
        <p className="fieldHint">
          Se usa como valor inicial en el formulario de <code>/tareas/nueva</code>.
        </p>
      </div>

      <div className={styles.group}>
        <label
          className={styles.toggle}
          htmlFor="compact-board"
          aria-label="Vista compacta del tablero"
        >
          <input
            id="compact-board"
            type="checkbox"
            checked={preferences.compact}
            onChange={(event) => updatePreferences({ compact: event.target.checked })}
          />
          <span className={styles.choiceBody}>
            <span className={styles.choiceTitle}>Vista compacta del tablero</span>
            <span className={styles.choiceText}>
              Oculta las descripciones y reduce el espacio entre tarjetas.
            </span>
          </span>
        </label>
      </div>

      <div className={styles.footer}>
        <output className={styles.note}>
          Los cambios se guardan automáticamente en <code>localStorage</code> con la clave{" "}
          <code>{PREFERENCES_STORAGE_KEY}</code>.
        </output>
        <button
          type="button"
          className="button buttonSecondary buttonSmall"
          onClick={resetPreferences}
        >
          Restaurar preferencias
        </button>
      </div>
    </div>
  );
}
