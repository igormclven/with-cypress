export const PRIORITIES = ["alta", "media", "baja"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUSES = ["pendiente", "en-curso", "completada"] as const;
export type TaskStatus = (typeof STATUSES)[number];

export const SORTS = ["due-asc", "priority", "recent"] as const;
export type SortKey = (typeof SORTS)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
}

export type TaskFieldErrors = Partial<Record<keyof TaskInput, string>>;

export interface TaskFilters {
  q: string;
  status: TaskStatus | "todas";
  priority: Priority | "todas";
  sort: SortKey;
}

export interface TaskStats {
  total: number;
  pendiente: number;
  enCurso: number;
  completada: number;
  vencidas: number;
}

export interface TasksResponse {
  tasks: Task[];
  stats: TaskStats;
}

export interface ApiError {
  error: string;
  fieldErrors?: TaskFieldErrors;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export type TaskSubmitResult =
  | { ok: true }
  | { ok: false; error?: string; fieldErrors?: TaskFieldErrors };
