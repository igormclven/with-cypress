"use client";

import { useRouter } from "next/navigation";

import type { ApiError, TaskInput, TaskSubmitResult } from "@/lib/types";

import { usePreferences } from "./preferences-provider";
import { TaskForm } from "./task-form";
import styles from "./task-form.module.css";

export function NewTaskForm() {
  const router = useRouter();
  const { preferences, hydrated } = usePreferences();

  async function handleSubmit(values: TaskInput): Promise<TaskSubmitResult> {
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as ApiError | null;
        return {
          ok: false,
          error: body?.error ?? "No se pudo crear la tarea.",
          fieldErrors: body?.fieldErrors,
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
      };
    }
  }

  if (!hydrated) {
    return <output className={styles.waiting}>Cargando formulario…</output>;
  }

  return (
    <TaskForm
      mode="create"
      defaultPriority={preferences.defaultPriority}
      submitLabel="Crear tarea"
      cancelHref="/tareas"
      onSubmit={handleSubmit}
      onSuccess={() => {
        router.push("/tareas");
        router.refresh();
      }}
    />
  );
}
