"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";

import {
  DESCRIPTION_MAX_LENGTH,
  PRIORITY_LABELS,
  STATUS_LABELS,
  validateTaskInput,
} from "@/lib/tasks";
import {
  PRIORITIES,
  STATUSES,
  type Priority,
  type Task,
  type TaskFieldErrors,
  type TaskInput,
  type TaskStatus,
  type TaskSubmitResult,
} from "@/lib/types";

import styles from "./task-form.module.css";

interface TaskFormProps {
  mode: "create" | "edit";
  initialTask?: Task;
  defaultPriority?: Priority;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (values: TaskInput) => Promise<TaskSubmitResult>;
  onSuccess?: (values: TaskInput) => void;
}

export function TaskForm({
  mode,
  initialTask,
  defaultPriority = "media",
  submitLabel,
  cancelHref,
  onSubmit,
  onSuccess,
}: TaskFormProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;
  const priorityId = `${baseId}-priority`;
  const statusId = `${baseId}-status`;
  const dueDateId = `${baseId}-due-date`;

  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(initialTask?.description ?? "");
  const [priority, setPriority] = useState<Priority>(initialTask?.priority ?? defaultPriority);
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status ?? "pendiente");
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? "");
  const [fieldErrors, setFieldErrors] = useState<TaskFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function clearFieldError(field: keyof TaskInput) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = validateTaskInput({
      title,
      description,
      priority,
      status,
      dueDate: dueDate === "" ? null : dueDate,
    });
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const result = await onSubmit(validation.value);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.error ?? null);
        return;
      }
      onSuccess?.(validation.value);
    } catch {
      setFormError("No se pudo conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError ? (
        <div className="alert" role="alert">
          <p>{formError}</p>
        </div>
      ) : null}

      <div className="field">
        <label className="label" htmlFor={titleId}>
          Título
        </label>
        <input
          id={titleId}
          name="title"
          className="input"
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            clearFieldError("title");
          }}
          aria-required="true"
          aria-invalid={fieldErrors.title ? "true" : undefined}
          aria-describedby={fieldErrors.title ? `${titleId}-error` : undefined}
          placeholder="Ej. Preparar la demo de Cypress"
          autoComplete="off"
        />
        {fieldErrors.title ? (
          <p id={`${titleId}-error`} className="fieldError" role="alert">
            {fieldErrors.title}
          </p>
        ) : null}
      </div>

      <div className="field">
        <div className={styles.labelRow}>
          <label className="label" htmlFor={descriptionId}>
            Descripción
          </label>
          <span
            className={`fieldHint ${description.length > DESCRIPTION_MAX_LENGTH ? styles.overLimit : ""}`}
            aria-hidden="true"
          >
            {description.length}/{DESCRIPTION_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={descriptionId}
          name="description"
          className="textarea"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            clearFieldError("description");
          }}
          aria-invalid={fieldErrors.description ? "true" : undefined}
          aria-describedby={fieldErrors.description ? `${descriptionId}-error` : undefined}
          placeholder="Contexto opcional para la tarea"
        />
        {fieldErrors.description ? (
          <p id={`${descriptionId}-error`} className="fieldError" role="alert">
            {fieldErrors.description}
          </p>
        ) : (
          <p className="fieldHint">Máximo {DESCRIPTION_MAX_LENGTH} caracteres.</p>
        )}
      </div>

      <div className={mode === "edit" ? styles.row : styles.rowSingle}>
        <div className="field">
          <label className="label" htmlFor={priorityId}>
            Prioridad
          </label>
          <select
            id={priorityId}
            name="priority"
            className="select"
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value as Priority);
              clearFieldError("priority");
            }}
            aria-invalid={fieldErrors.priority ? "true" : undefined}
            aria-describedby={fieldErrors.priority ? `${priorityId}-error` : undefined}
          >
            {PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {PRIORITY_LABELS[option]}
              </option>
            ))}
          </select>
          {fieldErrors.priority ? (
            <p id={`${priorityId}-error`} className="fieldError" role="alert">
              {fieldErrors.priority}
            </p>
          ) : null}
        </div>

        {mode === "edit" ? (
          <div className="field">
            <label className="label" htmlFor={statusId}>
              Estado
            </label>
            <select
              id={statusId}
              name="status"
              className="select"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as TaskStatus);
                clearFieldError("status");
              }}
              aria-invalid={fieldErrors.status ? "true" : undefined}
              aria-describedby={fieldErrors.status ? `${statusId}-error` : undefined}
            >
              {STATUSES.map((option) => (
                <option key={option} value={option}>
                  {STATUS_LABELS[option]}
                </option>
              ))}
            </select>
            {fieldErrors.status ? (
              <p id={`${statusId}-error`} className="fieldError" role="alert">
                {fieldErrors.status}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="field">
        <label className="label" htmlFor={dueDateId}>
          Fecha límite (opcional)
        </label>
        <input
          id={dueDateId}
          name="dueDate"
          className="input"
          type="date"
          value={dueDate}
          onChange={(event) => {
            setDueDate(event.target.value);
            clearFieldError("dueDate");
          }}
          aria-invalid={fieldErrors.dueDate ? "true" : undefined}
          aria-describedby={fieldErrors.dueDate ? `${dueDateId}-error` : undefined}
        />
        {fieldErrors.dueDate ? (
          <p id={`${dueDateId}-error`} className="fieldError" role="alert">
            {fieldErrors.dueDate}
          </p>
        ) : null}
      </div>

      <div className={styles.actions}>
        <button type="submit" className="button buttonPrimary" disabled={pending}>
          {pending ? "Guardando…" : submitLabel}
        </button>
        <Link href={cancelHref} className="button buttonSecondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
