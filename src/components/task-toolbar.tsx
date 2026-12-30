import { PRIORITY_LABELS, SORT_LABELS, isDefaultFilters } from "@/lib/tasks";
import {
  PRIORITIES,
  SORTS,
  STATUSES,
  type Priority,
  type SortKey,
  type TaskFilters,
  type TaskStatus,
} from "@/lib/types";

import styles from "./task-toolbar.module.css";

interface TaskToolbarProps {
  filters: TaskFilters;
  onChange: (patch: Partial<TaskFilters>) => void;
  onClear: () => void;
}

const STATUS_FILTER_LABELS: Record<TaskStatus | "todas", string> = {
  todas: "Todas",
  pendiente: "Pendientes",
  "en-curso": "En curso",
  completada: "Completadas",
};

export function TaskToolbar({ filters, onChange, onClear }: TaskToolbarProps) {
  const showClear = !isDefaultFilters(filters);

  return (
    <div className={styles.toolbar}>
      <label className={`field ${styles.searchField}`} htmlFor="task-search">
        <span className="label">Buscar tareas</span>
        <input
          id="task-search"
          className="input"
          type="search"
          placeholder="Título o descripción"
          value={filters.q}
          onChange={(event) => onChange({ q: event.target.value })}
        />
      </label>

      <label className="field" htmlFor="filter-status">
        <span className="label">Estado</span>
        <select
          id="filter-status"
          className="select"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as TaskStatus | "todas" })}
        >
          {(["todas", ...STATUSES] as const).map((status) => (
            <option key={status} value={status}>
              {STATUS_FILTER_LABELS[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="field" htmlFor="filter-priority">
        <span className="label">Prioridad</span>
        <select
          id="filter-priority"
          className="select"
          value={filters.priority}
          onChange={(event) => onChange({ priority: event.target.value as Priority | "todas" })}
        >
          <option value="todas">Todas</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>

      <label className="field" htmlFor="filter-sort">
        <span className="label">Ordenar por</span>
        <select
          id="filter-sort"
          className="select"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as SortKey })}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
      </label>

      {showClear ? (
        <button
          type="button"
          className={`button buttonGhost buttonSmall ${styles.clear}`}
          onClick={onClear}
        >
          Limpiar filtros
        </button>
      ) : null}
    </div>
  );
}
