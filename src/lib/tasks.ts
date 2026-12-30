import {
  PRIORITIES,
  SORTS,
  STATUSES,
  type Priority,
  type SortKey,
  type Task,
  type TaskFieldErrors,
  type TaskFilters,
  type TaskInput,
  type TaskStats,
  type TaskStatus,
} from "./types";

export const PRIORITY_LABELS: Record<Priority, string> = {
  alta: "Alta",
  media: "Media",
  baja: "Baja",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pendiente: "Pendiente",
  "en-curso": "En curso",
  completada: "Completada",
};

export const SORT_LABELS: Record<SortKey, string> = {
  "due-asc": "Vence pronto",
  priority: "Prioridad",
  recent: "Más recientes",
};

export const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  pendiente: "en-curso",
  "en-curso": "completada",
  completada: "pendiente",
};

export const NEXT_STATUS_ACTION: Record<TaskStatus, string> = {
  pendiente: "Empezar",
  "en-curso": "Completar",
  completada: "Reabrir",
};

const PRIORITY_WEIGHT: Record<Priority, number> = { alta: 0, media: 1, baja: 2 };
const DAY_MS = 86_400_000;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 80;
export const DESCRIPTION_MAX_LENGTH = 280;

export const DEFAULT_FILTERS: TaskFilters = {
  q: "",
  status: "todas",
  priority: "todas",
  sort: "due-asc",
};

export function parseDateOnly(value: string): Date | null {
  const match = DATE_ONLY.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function daysUntilDue(dueDate: string, now: Date): number | null {
  const due = parseDateOnly(dueDate);
  if (!due) return null;
  const dueUtc = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((dueUtc - todayUtc) / DAY_MS);
}

export function formatDueLabel(dueDate: string, now: Date): string {
  const diff = daysUntilDue(dueDate, now);
  if (diff === null) return "Fecha no válida";
  if (diff < 0) {
    return diff === -1 ? "Vencida ayer" : `Vencida hace ${Math.abs(diff)} días`;
  }
  if (diff === 0) return "Vence hoy";
  if (diff === 1) return "Vence mañana";
  return `Vence en ${diff} días`;
}

const shortDateFormatter = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const longDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatShortDate(dueDate: string): string {
  const date = parseDateOnly(dueDate);
  return date ? shortDateFormatter.format(date).replace(".", "") : dueDate;
}

export function formatIsoDate(isoTimestamp: string): string {
  const date = parseDateOnly(isoTimestamp.slice(0, 10));
  return date ? longDateFormatter.format(date) : isoTimestamp.slice(0, 10);
}

export function formatTaskDueLabel(task: Pick<Task, "status" | "dueDate">, now: Date): string {
  if (!task.dueDate) return "Sin fecha";
  if (task.status === "completada") return "Completada";
  return formatDueLabel(task.dueDate, now);
}

export function isOverdue(task: Pick<Task, "status" | "dueDate">, now: Date): boolean {
  if (task.status === "completada" || !task.dueDate) return false;
  const diff = daysUntilDue(task.dueDate, now);
  return diff !== null && diff < 0;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function compareDueDates(a: Task, b: Task): number {
  if (a.dueDate === b.dueDate) return 0;
  if (a.dueDate === null) return 1;
  if (b.dueDate === null) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
}

function compareByDue(a: Task, b: Task): number {
  return (
    compareDueDates(a, b) ||
    PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
    a.title.localeCompare(b.title, "es")
  );
}

function compareByPriority(a: Task, b: Task): number {
  return (
    PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
    compareDueDates(a, b) ||
    a.title.localeCompare(b.title, "es")
  );
}

function compareByRecent(a: Task, b: Task): number {
  return b.createdAt.localeCompare(a.createdAt) || a.title.localeCompare(b.title, "es");
}

const COMPARATORS: Record<SortKey, (a: Task, b: Task) => number> = {
  "due-asc": compareByDue,
  priority: compareByPriority,
  recent: compareByRecent,
};

export function applyFilters(tasks: readonly Task[], filters: TaskFilters): Task[] {
  const query = normalizeText(filters.q.trim());
  const filtered = tasks.filter((task) => {
    if (filters.status !== "todas" && task.status !== filters.status) return false;
    if (filters.priority !== "todas" && task.priority !== filters.priority) return false;
    if (query && !normalizeText(`${task.title} ${task.description}`).includes(query)) return false;
    return true;
  });
  return [...filtered].sort(COMPARATORS[filters.sort]);
}

export function computeStats(tasks: readonly Task[], now: Date): TaskStats {
  const stats: TaskStats = {
    total: tasks.length,
    pendiente: 0,
    enCurso: 0,
    completada: 0,
    vencidas: 0,
  };
  for (const task of tasks) {
    if (task.status === "pendiente") stats.pendiente += 1;
    else if (task.status === "en-curso") stats.enCurso += 1;
    else stats.completada += 1;
    if (isOverdue(task, now)) stats.vencidas += 1;
  }
  return stats;
}

export function isDefaultFilters(filters: TaskFilters): boolean {
  return (
    filters.q.trim() === "" &&
    filters.status === DEFAULT_FILTERS.status &&
    filters.priority === DEFAULT_FILTERS.priority &&
    filters.sort === DEFAULT_FILTERS.sort
  );
}

export function taskFiltersToQuery(filters: TaskFilters): string {
  const params = new URLSearchParams();
  const query = filters.q.trim();
  if (query) params.set("q", query);
  if (filters.status !== "todas") params.set("status", filters.status);
  if (filters.priority !== "todas") params.set("priority", filters.priority);
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set("sort", filters.sort);
  return params.toString();
}

export function taskFiltersFromQuery(params: URLSearchParams): TaskFilters {
  const status = params.get("status");
  const priority = params.get("priority");
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? DEFAULT_FILTERS.q,
    status: STATUSES.includes(status as TaskStatus) ? (status as TaskStatus) : "todas",
    priority: PRIORITIES.includes(priority as Priority) ? (priority as Priority) : "todas",
    sort: SORTS.includes(sort as SortKey) ? (sort as SortKey) : DEFAULT_FILTERS.sort,
  };
}

export type TaskValidationResult =
  | { ok: true; value: TaskInput }
  | { ok: false; fieldErrors: TaskFieldErrors };

export function validateTaskInput(input: unknown): TaskValidationResult {
  const record =
    typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
  const fieldErrors: TaskFieldErrors = {};

  const rawTitle = record.title;
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  if (title.length === 0) {
    fieldErrors.title = "El título es obligatorio.";
  } else if (title.length < TITLE_MIN_LENGTH) {
    fieldErrors.title = `El título debe tener al menos ${TITLE_MIN_LENGTH} caracteres.`;
  } else if (title.length > TITLE_MAX_LENGTH) {
    fieldErrors.title = `El título no puede superar los ${TITLE_MAX_LENGTH} caracteres.`;
  }

  const rawDescription = record.description;
  const description = typeof rawDescription === "string" ? rawDescription.trim() : "";
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    fieldErrors.description = `La descripción no puede superar los ${DESCRIPTION_MAX_LENGTH} caracteres.`;
  }

  const rawPriority = record.priority;
  if (!PRIORITIES.includes(rawPriority as Priority)) {
    fieldErrors.priority = "Selecciona una prioridad válida.";
  }

  const rawStatus = record.status ?? "pendiente";
  if (!STATUSES.includes(rawStatus as TaskStatus)) {
    fieldErrors.status = "Selecciona un estado válido.";
  }

  const rawDueDate = record.dueDate;
  let dueDate: string | null = null;
  if (rawDueDate !== null && rawDueDate !== undefined && rawDueDate !== "") {
    if (typeof rawDueDate !== "string" || parseDateOnly(rawDueDate) === null) {
      fieldErrors.dueDate = "La fecha límite no es válida.";
    } else {
      dueDate = rawDueDate;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    value: {
      title,
      description,
      priority: rawPriority as Priority,
      status: rawStatus as TaskStatus,
      dueDate,
    },
  };
}

export function validateTaskPatch(existing: Task, patch: unknown): TaskValidationResult {
  const record =
    typeof patch === "object" && patch !== null ? (patch as Record<string, unknown>) : {};
  const has = (key: string) => Object.prototype.hasOwnProperty.call(record, key);
  const merged: Record<string, unknown> = {
    title: existing.title,
    description: existing.description,
    priority: existing.priority,
    status: existing.status,
    dueDate: existing.dueDate,
  };
  for (const key of ["title", "description", "priority", "status", "dueDate"]) {
    if (has(key)) merged[key] = record[key];
  }
  return validateTaskInput(merged);
}
