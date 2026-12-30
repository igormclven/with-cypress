import Link from "next/link";

import {
  NEXT_STATUS,
  NEXT_STATUS_ACTION,
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatShortDate,
  formatTaskDueLabel,
  isOverdue,
} from "@/lib/tasks";
import type { Priority, Task, TaskStatus } from "@/lib/types";

import styles from "./task-card.module.css";

interface TaskCardProps {
  task: Task;
  now: Date;
  compact?: boolean;
  busy?: boolean;
  onAdvance?: (task: Task, nextStatus: TaskStatus) => void;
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

export function TaskCard({ task, now, compact = false, busy = false, onAdvance }: TaskCardProps) {
  const overdue = isOverdue(task, now);

  return (
    <article
      className={`${styles.card} ${compact ? styles.compact : ""}`}
      data-compact={compact ? "true" : undefined}
    >
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link href={`/tareas/${task.id}`}>{task.title}</Link>
        </h3>
        {task.description ? <p className={styles.description}>{task.description}</p> : null}
      </div>

      <div className={styles.meta}>
        <span className="badge" data-tone={STATUS_TONES[task.status]}>
          {STATUS_LABELS[task.status]}
        </span>
        <span className="badge" data-tone={PRIORITY_TONES[task.priority]}>
          Prioridad {PRIORITY_LABELS[task.priority].toLowerCase()}
        </span>
        {task.dueDate ? (
          <span className={styles.due} data-overdue={overdue ? "true" : undefined}>
            <time dateTime={task.dueDate}>{formatShortDate(task.dueDate)}</time>
            <span aria-hidden="true"> · </span>
            {formatTaskDueLabel(task, now)}
          </span>
        ) : (
          <span className={styles.due}>Sin fecha</span>
        )}

        {onAdvance ? (
          <button
            type="button"
            className={`button buttonSecondary buttonSmall ${styles.action}`}
            onClick={() => onAdvance(task, NEXT_STATUS[task.status])}
            disabled={busy}
            aria-label={`${NEXT_STATUS_ACTION[task.status]} «${task.title}»`}
          >
            {busy ? "Guardando…" : NEXT_STATUS_ACTION[task.status]}
          </button>
        ) : null}
      </div>
    </article>
  );
}
