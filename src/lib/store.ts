import { randomUUID } from "node:crypto";

import { DEMO_ACCOUNTS, toPublicUser } from "./demo-accounts";
import { applyFilters, computeStats } from "./tasks";
import type { Priority, Task, TaskFilters, TaskInput, TaskStats, TaskStatus, User } from "./types";

const DAY_MS = 86_400_000;

interface SeedDefinition {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueOffset: number;
  createdDaysAgo: number;
  createdBy: string;
}

const SEED_DEFINITIONS: readonly SeedDefinition[] = [
  {
    title: "Preparar la demo de Cypress 16",
    description:
      "Revisar la guía de migración y decidir qué funciones de Cypress queremos enseñar en el ejemplo.",
    status: "en-curso",
    priority: "alta",
    dueOffset: 2,
    createdDaysAgo: 1,
    createdBy: "u-ana",
  },
  {
    title: "Revisar la guía de migración a Cypress 16",
    description:
      "Comprobar los cambios de red nativa, cy.env() y la deprecación de Electron como navegador de pruebas.",
    status: "pendiente",
    priority: "alta",
    dueOffset: -2,
    createdDaysAgo: 3,
    createdBy: "u-ana",
  },
  {
    title: "Configurar el workflow de CI",
    description:
      "Ejecutar formato, lint, tipos, Vitest y Cypress en Chrome dentro de GitHub Actions.",
    status: "pendiente",
    priority: "media",
    dueOffset: 1,
    createdDaysAgo: 2,
    createdBy: "u-luis",
  },
  {
    title: "Escribir las pruebas de componente",
    description: "Montar TaskCard, TaskForm y TaskToolbar con cy.mount y espías de Cypress.",
    status: "en-curso",
    priority: "media",
    dueOffset: -1,
    createdDaysAgo: 4,
    createdBy: "u-luis",
  },
  {
    title: "Diseñar la pantalla de ajustes",
    description: "Tema, prioridad por defecto y vista compacta guardados en localStorage.",
    status: "pendiente",
    priority: "media",
    dueOffset: 6,
    createdDaysAgo: 5,
    createdBy: "u-ana",
  },
  {
    title: "Documentar la suite en /about",
    description: "Explicar qué demuestra cada spec y cómo ejecutar las pruebas.",
    status: "pendiente",
    priority: "baja",
    dueOffset: 10,
    createdDaysAgo: 6,
    createdBy: "u-ana",
  },
  {
    title: "Actualizar el README en español",
    description: "Sustituir el boilerplate de 2022 por la documentación del ejemplo moderno.",
    status: "completada",
    priority: "baja",
    dueOffset: -5,
    createdDaysAgo: 8,
    createdBy: "u-ana",
  },
  {
    title: "Migrar el ejemplo a App Router",
    description: "Mover pages/ a src/app, convertir a TypeScript y eliminar next: latest.",
    status: "completada",
    priority: "alta",
    dueOffset: -8,
    createdDaysAgo: 12,
    createdBy: "u-luis",
  },
  {
    title: "Eliminar el boilerplate de 2022",
    description:
      "Borrar cypress.json, cypress/integration y los estilos heredados de create-next-app.",
    status: "completada",
    priority: "media",
    dueOffset: -7,
    createdDaysAgo: 10,
    createdBy: "u-ana",
  },
];

interface FaroStore {
  tasks: Task[];
  sessions: Map<string, string>;
  sequence: number;
}

const globalStore = globalThis as typeof globalThis & { __faroStore?: FaroStore };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function dateOnlyWithOffset(offsetDays: number, now: Date): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function createSeedTasks(now: Date): Task[] {
  return SEED_DEFINITIONS.map((seed, index) => {
    const createdAt = new Date(now.getTime() - seed.createdDaysAgo * DAY_MS).toISOString();
    return {
      id: `t-${index + 1}`,
      title: seed.title,
      description: seed.description,
      status: seed.status,
      priority: seed.priority,
      dueDate: dateOnlyWithOffset(seed.dueOffset, now),
      createdAt,
      updatedAt: createdAt,
      createdBy: seed.createdBy,
    };
  });
}

function getStore(): FaroStore {
  if (!globalStore.__faroStore) {
    const tasks = createSeedTasks(new Date());
    globalStore.__faroStore = { tasks, sessions: new Map(), sequence: tasks.length };
  }
  return globalStore.__faroStore;
}

export function resetDemoData(now = new Date()): { tasks: number } {
  const store = getStore();
  const tasks = createSeedTasks(now);
  store.tasks = tasks;
  store.sequence = tasks.length;
  return { tasks: tasks.length };
}

export function listTasks(filters: TaskFilters): { tasks: Task[]; stats: TaskStats } {
  const store = getStore();
  return {
    tasks: applyFilters(store.tasks, filters),
    stats: computeStats(store.tasks, new Date()),
  };
}

export function getTaskById(id: string): Task | null {
  return getStore().tasks.find((task) => task.id === id) ?? null;
}

export function createTask(input: TaskInput, userId: string): Task {
  const store = getStore();
  const timestamp = new Date().toISOString();
  store.sequence += 1;
  const task: Task = {
    id: `t-${store.sequence}`,
    ...input,
    createdBy: userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.tasks.push(task);
  return task;
}

export function updateTask(id: string, input: TaskInput): Task | null {
  const store = getStore();
  const index = store.tasks.findIndex((task) => task.id === id);
  if (index === -1) return null;
  const updated: Task = {
    ...store.tasks[index]!,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  store.tasks[index] = updated;
  return updated;
}

export function deleteTask(id: string): boolean {
  const store = getStore();
  const index = store.tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  store.tasks.splice(index, 1);
  return true;
}

export function authenticate(email: string, password: string): User | null {
  const normalizedEmail = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find(
    (candidate) =>
      candidate.email.toLowerCase() === normalizedEmail && candidate.password === password,
  );
  return account ? toPublicUser(account) : null;
}

export function createSession(userId: string): string {
  const token = randomUUID();
  getStore().sessions.set(token, userId);
  return token;
}

export function getUserForSession(token: string | undefined): User | null {
  if (!token) return null;
  const userId = getStore().sessions.get(token);
  if (!userId) return null;
  const account = DEMO_ACCOUNTS.find((candidate) => candidate.id === userId);
  return account ? toPublicUser(account) : null;
}

export function deleteSession(token: string | undefined): void {
  if (token) getStore().sessions.delete(token);
}
