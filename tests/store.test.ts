import { beforeEach, describe, expect, it } from "vitest";

import {
  authenticate,
  createSession,
  createTask,
  deleteSession,
  deleteTask,
  getTaskById,
  getUserForSession,
  listTasks,
  resetDemoData,
  updateTask,
} from "@/lib/store";
import { DEFAULT_FILTERS } from "@/lib/tasks";

const SAMPLE_INPUT = {
  title: "Tarea creada en la prueba",
  description: "Sale del store en memoria",
  priority: "alta" as const,
  status: "pendiente" as const,
  dueDate: "2026-07-01",
};

beforeEach(() => {
  resetDemoData();
});

describe("store en memoria", () => {
  it("arranca con las nueve tareas de ejemplo", () => {
    const { tasks, stats } = listTasks(DEFAULT_FILTERS);
    expect(tasks).toHaveLength(9);
    expect(stats).toMatchObject({
      total: 9,
      pendiente: 4,
      enCurso: 2,
      completada: 3,
    });
    expect(stats.vencidas).toBeGreaterThan(0);
  });

  it("aplica filtros sobre las tareas sembradas", () => {
    const { tasks } = listTasks({
      ...DEFAULT_FILTERS,
      status: "pendiente",
      priority: "alta",
    });
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.title).toContain("migración");
  });

  it("crea, actualiza y elimina tareas con ids incrementales", () => {
    const created = createTask(SAMPLE_INPUT, "u-ana");
    expect(created.id).toBe("t-10");
    expect(created.createdBy).toBe("u-ana");
    expect(getTaskById(created.id)).toEqual(created);

    const updated = updateTask(created.id, { ...SAMPLE_INPUT, status: "completada" });
    expect(updated?.status).toBe("completada");
    expect(getTaskById(created.id)?.status).toBe("completada");
    expect(updateTask("no-existe", SAMPLE_INPUT)).toBeNull();

    expect(deleteTask(created.id)).toBe(true);
    expect(getTaskById(created.id)).toBeNull();
    expect(deleteTask(created.id)).toBe(false);
  });

  it("reinicia las tareas sin tocar las sesiones activas", () => {
    const token = createSession("u-ana");
    createTask(SAMPLE_INPUT, "u-ana");
    expect(listTasks(DEFAULT_FILTERS).tasks).toHaveLength(10);

    resetDemoData();

    expect(listTasks(DEFAULT_FILTERS).tasks).toHaveLength(9);
    expect(getUserForSession(token)?.name).toBe("Ana Torres");
  });
});

describe("autenticación demo", () => {
  it("valida credenciales sin distinguir mayúsculas en el correo", () => {
    const user = authenticate("ANA@faro.dev", "faro1234");
    expect(user).toEqual({
      id: "u-ana",
      name: "Ana Torres",
      email: "ana@faro.dev",
      role: "Producto",
    });
    expect(user).not.toHaveProperty("password");
    expect(authenticate("ana@faro.dev", "incorrecta")).toBeNull();
    expect(authenticate("nadie@faro.dev", "faro1234")).toBeNull();
  });

  it("gestiona tokens de sesión", () => {
    const token = createSession("u-luis");
    expect(getUserForSession(token)?.name).toBe("Luis Gómez");
    expect(getUserForSession("token-inventado")).toBeNull();
    expect(getUserForSession(undefined)).toBeNull();

    deleteSession(token);
    expect(getUserForSession(token)).toBeNull();
  });
});
