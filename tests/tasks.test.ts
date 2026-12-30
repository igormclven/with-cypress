import { describe, expect, it } from "vitest";

import {
  DEFAULT_FILTERS,
  NEXT_STATUS,
  NEXT_STATUS_ACTION,
  applyFilters,
  computeStats,
  daysUntilDue,
  formatDueLabel,
  formatShortDate,
  formatTaskDueLabel,
  isDefaultFilters,
  isOverdue,
  parseDateOnly,
  taskFiltersFromQuery,
  taskFiltersToQuery,
  validateTaskInput,
  validateTaskPatch,
} from "@/lib/tasks";
import type { Task } from "@/lib/types";

const NOW = new Date(2026, 5, 15, 10, 30, 0);

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t-1",
    title: "Tarea de prueba",
    description: "Descripción de prueba",
    status: "pendiente",
    priority: "media",
    dueDate: "2026-06-16",
    createdAt: "2026-06-10T09:00:00.000Z",
    updatedAt: "2026-06-10T09:00:00.000Z",
    createdBy: "u-ana",
    ...overrides,
  };
}

describe("fechas", () => {
  it("parsea fechas ISO sin hora y rechaza fechas imposibles", () => {
    const parsed = parseDateOnly("2026-06-15");
    expect(parsed).not.toBeNull();
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(5);
    expect(parsed?.getDate()).toBe(15);

    expect(parseDateOnly("2026-02-31")).toBeNull();
    expect(parseDateOnly("15/06/2026")).toBeNull();
    expect(parseDateOnly("2026-6-5")).toBeNull();
  });

  it("calcula días de diferencia respecto a hoy", () => {
    expect(daysUntilDue("2026-06-15", NOW)).toBe(0);
    expect(daysUntilDue("2026-06-18", NOW)).toBe(3);
    expect(daysUntilDue("2026-06-13", NOW)).toBe(-2);
    expect(daysUntilDue("fecha-mala", NOW)).toBeNull();
  });

  it("formatea etiquetas relativas de vencimiento", () => {
    expect(formatDueLabel("2026-06-13", NOW)).toBe("Vencida hace 2 días");
    expect(formatDueLabel("2026-06-14", NOW)).toBe("Vencida ayer");
    expect(formatDueLabel("2026-06-15", NOW)).toBe("Vence hoy");
    expect(formatDueLabel("2026-06-16", NOW)).toBe("Vence mañana");
    expect(formatDueLabel("2026-06-20", NOW)).toBe("Vence en 5 días");
    expect(formatDueLabel("fecha-mala", NOW)).toBe("Fecha no válida");
  });

  it("formatea fechas cortas en español", () => {
    expect(formatShortDate("2026-06-15")).toMatch(/^15\s+jun\.?$/i);
    expect(formatShortDate("2026-12-01")).toMatch(/^1\s+dic\.?$/i);
  });

  it("marca vencidas solo si están abiertas y con fecha pasada", () => {
    expect(isOverdue(makeTask({ dueDate: "2026-06-13" }), NOW)).toBe(true);
    expect(isOverdue(makeTask({ dueDate: "2026-06-15" }), NOW)).toBe(false);
    expect(isOverdue(makeTask({ dueDate: "2026-06-13", status: "completada" }), NOW)).toBe(false);
    expect(isOverdue(makeTask({ dueDate: null }), NOW)).toBe(false);
  });

  it("cambia la etiqueta de vencimiento cuando la tarea está completada", () => {
    expect(formatTaskDueLabel(makeTask({ dueDate: null }), NOW)).toBe("Sin fecha");
    expect(formatTaskDueLabel(makeTask({ dueDate: "2026-06-13" }), NOW)).toBe(
      "Vencida hace 2 días",
    );
    expect(formatTaskDueLabel(makeTask({ dueDate: "2026-06-13", status: "completada" }), NOW)).toBe(
      "Completada",
    );
  });
});

describe("filtros, orden y estadísticas", () => {
  const tasks: Task[] = [
    makeTask({
      id: "a",
      title: "Preparar la demo",
      description: "Revisar la guía de Cypress",
      status: "pendiente",
      priority: "alta",
      dueDate: "2026-06-20",
      createdAt: "2026-06-01T10:00:00.000Z",
    }),
    makeTask({
      id: "b",
      title: "Guía de migración",
      description: "Comprobar la red nativa",
      status: "en-curso",
      priority: "media",
      dueDate: "2026-06-13",
      createdAt: "2026-06-12T10:00:00.000Z",
    }),
    makeTask({
      id: "c",
      title: "Documentar la suite",
      description: "Actualizar el README",
      status: "completada",
      priority: "baja",
      dueDate: null,
      createdAt: "2026-06-05T10:00:00.000Z",
    }),
    makeTask({
      id: "d",
      title: "Configurar CI",
      description: "Chrome en GitHub Actions",
      status: "pendiente",
      priority: "alta",
      dueDate: "2026-06-25",
      createdAt: "2026-06-10T10:00:00.000Z",
    }),
  ];

  it("filtra por texto ignorando mayúsculas y acentos", () => {
    const result = applyFilters(tasks, { ...DEFAULT_FILTERS, q: "MIGRACION" });
    expect(result.map((task) => task.id)).toEqual(["b"]);
  });

  it("filtra por estado y prioridad", () => {
    expect(
      applyFilters(tasks, { ...DEFAULT_FILTERS, status: "pendiente" }).map((task) => task.id),
    ).toEqual(["a", "d"]);
    expect(
      applyFilters(tasks, { ...DEFAULT_FILTERS, priority: "alta" }).map((task) => task.id),
    ).toEqual(["a", "d"]);
    expect(
      applyFilters(tasks, { ...DEFAULT_FILTERS, status: "pendiente", priority: "media" }),
    ).toEqual([]);
  });

  it("ordena por vencimiento con las fechas vacías al final", () => {
    const result = applyFilters(tasks, { ...DEFAULT_FILTERS, sort: "due-asc" });
    expect(result.map((task) => task.id)).toEqual(["b", "a", "d", "c"]);
  });

  it("ordena por prioridad y por más recientes", () => {
    expect(
      applyFilters(tasks, { ...DEFAULT_FILTERS, sort: "priority" }).map((task) => task.id),
    ).toEqual(["a", "d", "b", "c"]);
    expect(
      applyFilters(tasks, { ...DEFAULT_FILTERS, sort: "recent" }).map((task) => task.id),
    ).toEqual(["b", "d", "c", "a"]);
  });

  it("no muta el array original", () => {
    const original = tasks.map((task) => task.id);
    applyFilters(tasks, { ...DEFAULT_FILTERS, sort: "recent" });
    expect(tasks.map((task) => task.id)).toEqual(original);
  });

  it("calcula estadísticas", () => {
    expect(computeStats(tasks, NOW)).toEqual({
      total: 4,
      pendiente: 2,
      enCurso: 1,
      completada: 1,
      vencidas: 1,
    });
  });

  it("detecta filtros predeterminados y serializa la query", () => {
    expect(isDefaultFilters(DEFAULT_FILTERS)).toBe(true);
    expect(taskFiltersToQuery(DEFAULT_FILTERS)).toBe("");

    const custom = { q: "cypress", status: "pendiente", priority: "alta", sort: "recent" } as const;
    expect(isDefaultFilters(custom)).toBe(false);
    const query = taskFiltersToQuery(custom);
    expect(query).toContain("q=cypress");
    expect(taskFiltersFromQuery(new URLSearchParams(query))).toEqual(custom);
  });

  it("ignora valores inválidos al leer la query", () => {
    expect(taskFiltersFromQuery(new URLSearchParams("status=raro&priority=x&sort=malo"))).toEqual(
      DEFAULT_FILTERS,
    );
  });
});

describe("validación", () => {
  const validInput = {
    title: "  Preparar demo  ",
    description: "  Descripción  ",
    priority: "alta",
    status: "pendiente",
    dueDate: "2026-06-20",
  };

  it("normaliza un formulario válido", () => {
    const result = validateTaskInput(validInput);
    expect(result).toEqual({
      ok: true,
      value: {
        title: "Preparar demo",
        description: "Descripción",
        priority: "alta",
        status: "pendiente",
        dueDate: "2026-06-20",
      },
    });
  });

  it("usa pendiente como estado por defecto y permite fecha vacía", () => {
    const result = validateTaskInput({
      title: "Tarea válida",
      description: "",
      priority: "baja",
      dueDate: "",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe("pendiente");
      expect(result.value.dueDate).toBeNull();
    }
  });

  it("acumula errores de campos", () => {
    const result = validateTaskInput({
      title: "  ",
      description: "x".repeat(281),
      priority: "urgente",
      status: "volando",
      dueDate: "2026-02-31",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors).toEqual({
        title: "El título es obligatorio.",
        description: "La descripción no puede superar los 280 caracteres.",
        priority: "Selecciona una prioridad válida.",
        status: "Selecciona un estado válido.",
        dueDate: "La fecha límite no es válida.",
      });
    }
  });

  it("valida longitudes del título", () => {
    const short = validateTaskInput({ ...validInput, title: "ab" });
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.fieldErrors.title).toContain("al menos 3");

    const long = validateTaskInput({ ...validInput, title: "x".repeat(81) });
    expect(long.ok).toBe(false);
    if (!long.ok) expect(long.fieldErrors.title).toContain("80");
  });

  it("aplica parches parciales sobre una tarea existente", () => {
    const existing = makeTask({ status: "pendiente" });
    const result = validateTaskPatch(existing, { status: "completada" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.title).toBe(existing.title);
      expect(result.value.status).toBe("completada");
    }

    const invalid = validateTaskPatch(existing, { title: "x" });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.fieldErrors).toHaveProperty("title");
  });

  it("define transiciones y etiquetas de acción", () => {
    expect(NEXT_STATUS).toEqual({
      pendiente: "en-curso",
      "en-curso": "completada",
      completada: "pendiente",
    });
    expect(NEXT_STATUS_ACTION).toEqual({
      pendiente: "Empezar",
      "en-curso": "Completar",
      completada: "Reabrir",
    });
  });
});
