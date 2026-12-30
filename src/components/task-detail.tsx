"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatIsoDate,
  formatShortDate,
  formatTaskDueLabel,
  isOverdue,
} from "@/lib/tasks";
import type {
  ApiError,
  Priority,
  Task,
  TaskInput,
  TaskStatus,
  TaskSubmitResult,
} from "@/lib/types";
import { useClientNow } from "@/lib/use-client-now";

import { TaskForm } from "./task-form";
import styles from "./task-detail.module.css";

interface TaskDetailProps {
  initialTask: Task;
  now: Date;
}

const STATUS_TONES: Record<TaskStatus, "neutral" | "info" | "success"> = {
  pendiente: "neutral",
  "en-curso": "info",
  completada: "success",
};

const PRIORITY_TONES: Record<Priority, "danger" | "accent" | "neutral"> = {
  alta: "danger",
  media: "accent",
  baja: "neutral",
};

export function TaskDetail({ initialTask, now }: TaskDetailProps) {
  const router = useRouter();
  const referenceNow = useClientNow(now);
  const [task, setTask] = useState(initialTask);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const overdue = isOverdue(task, referenceNow);

  async function handleSubmit(values: TaskInput): Promise<TaskSubmitResult> {
    setSaved(false);
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json().catch(() => null)) as (ApiError & { task?: Task }) | null;
      if (!response.ok || !body?.task) {
        return {
          ok: false,
          error: body?.error ?? "No se pudieron guardar los cambios.",
          fieldErrors: body?.fieldErrors,
        };
      }
      setTask(body.task);
      setSaved(true);
      router.refresh();
      return { ok: true };
    } catch {
      return { ok: false, error: "No se pudo conectar con el servidor. Inténtalo de nuevo." };
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (!response.ok && response.status !== 404) {
        setDeleteError("No se pudo eliminar la tarea. Inténtalo de nuevo.");
        return;
      }
      router.push("/tareas");
      router.refresh();
    } catch {
      setDeleteError("No se pudo conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <Link href="/tareas" className={styles.back}>
        ← Volver al tablero
      </Link>

      <header className={styles.header}>
        <div className={styles.badges}>
          <span className="badge" data-tone={STATUS_TONES[task.status]}>
            {STATUS_LABELS[task.status]}
          </span>
          <span className="badge" data-tone={PRIORITY_TONES[task.priority]}>
            Prioridad {PRIORITY_LABELS[task.priority].toLowerCase()}
          </span>
          {task.dueDate ? (
            <span
              className={`badge ${overdue ? styles.overdueBadge : ""}`}
              data-tone={overdue ? "danger" : "neutral"}
            >
              <time dateTime={task.dueDate}>{formatShortDate(task.dueDate)}</time>
              <span aria-hidden="true">·</span>
              {formatTaskDueLabel(task, referenceNow)}
            </span>
          ) : (
            <span className="badge" data-tone="neutral">
              Sin fecha
            </span>
          )}
        </div>
        <h1 className={styles.title}>{task.title}</h1>
        <p className={styles.description}>
          {task.description || "Esta tarea no tiene descripción."}
        </p>
        <p className={styles.dates}>
          Creada el {formatIsoDate(task.createdAt)} · Última actualización el{" "}
          {formatIsoDate(task.updatedAt)}
        </p>
      </header>

      <section className={styles.panel} aria-labelledby="edit-heading">
        <h2 id="edit-heading" className={styles.panelTitle}>
          Editar tarea
        </h2>
        {saved ? (
          <output className={`alert alertSuccess ${styles.saved}`}>
            <p>Cambios guardados.</p>
          </output>
        ) : null}
        <TaskForm
          mode="edit"
          initialTask={task}
          submitLabel="Guardar cambios"
          cancelHref="/tareas"
          onSubmit={handleSubmit}
          onSuccess={() => setSaved(true)}
        />
      </section>

      <section className={`${styles.panel} ${styles.dangerZone}`} aria-labelledby="danger-heading">
        <h2 id="danger-heading" className={styles.panelTitle}>
          Eliminar tarea
        </h2>
        <p className={styles.dangerText}>
          Esta acción borra la tarea del tablero y no se puede deshacer.
        </p>
        {deleteError ? (
          <div className="alert" role="alert">
            <p>{deleteError}</p>
          </div>
        ) : null}
        {confirming ? (
          <fieldset className={styles.confirm}>
            <legend className="visuallyHidden">Confirmar eliminación</legend>
            <p>¿Seguro que quieres eliminar «{task.title}»? Esta acción no se puede deshacer.</p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className="button buttonDanger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Eliminando…" : "Sí, eliminar tarea"}
              </button>
              <button
                type="button"
                className="button buttonSecondary"
                onClick={() => setConfirming(false)}
                disabled={deleting}
              >
                Cancelar
              </button>
            </div>
          </fieldset>
        ) : (
          <button type="button" className="button buttonDanger" onClick={() => setConfirming(true)}>
            Eliminar tarea
          </button>
        )}
      </section>
    </div>
  );
}
