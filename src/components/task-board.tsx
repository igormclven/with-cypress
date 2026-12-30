"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { DEFAULT_FILTERS, taskFiltersToQuery } from "@/lib/tasks";
import { useClientNow } from "@/lib/use-client-now";
import type { ApiError, Task, TaskFilters, TasksResponse, TaskStatus } from "@/lib/types";

import { usePreferences } from "./preferences-provider";
import { TaskCard } from "./task-card";
import { TaskToolbar } from "./task-toolbar";
import styles from "./task-board.module.css";

const FALLBACK_LOAD_ERROR =
  "No se pudieron cargar las tareas. Comprueba tu conexión e inténtalo de nuevo.";
const FALLBACK_ACTION_ERROR = "No se pudo actualizar la tarea. Inténtalo de nuevo.";

class LoadError extends Error {}

function wasAborted(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: string }).name === "AbortError"
  );
}

interface TaskBoardProps {
  now: Date;
}

export function TaskBoard({ now }: TaskBoardProps) {
  const { preferences } = usePreferences();
  const referenceNow = useClientNow(now);
  const [filters, setFilters] = useState<TaskFilters>({ ...DEFAULT_FILTERS });
  const [data, setData] = useState<TasksResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const query = useMemo(() => taskFiltersToQuery(filters), [filters]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/tasks${query ? `?${query}` : ""}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as ApiError | null;
          throw new LoadError(body?.error ?? "No se pudieron cargar las tareas.");
        }
        const result = (await response.json()) as TasksResponse;
        if (active) setData(result);
      } catch (caught: unknown) {
        if (!active || wasAborted(caught)) return;
        setError(caught instanceof LoadError ? caught.message : FALLBACK_LOAD_ERROR);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [query, reloadToken]);

  function updateFilters(patch: Partial<TaskFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function clearFilters() {
    setFilters({ ...DEFAULT_FILTERS });
  }

  async function handleAdvance(task: Task, nextStatus: TaskStatus) {
    setActionError(null);
    setPendingIds((current) => ({ ...current, [task.id]: true }));
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as ApiError | null;
        setActionError(body?.error ?? FALLBACK_ACTION_ERROR);
        return;
      }
      setReloadToken((token) => token + 1);
    } catch {
      setActionError(FALLBACK_ACTION_ERROR);
    } finally {
      setPendingIds((current) => {
        const next = { ...current };
        delete next[task.id];
        return next;
      });
    }
  }

  return (
    <div className={styles.board}>
      <div className={styles.headerRow}>
        <div>
          <p className={styles.eyebrow}>Tablero compartido</p>
          <h1 className={styles.title}>Tablero de tareas</h1>
          <p className={styles.lead}>
            Crea, filtra y avanza tareas. Todo lo que ves sale de Route Handlers con un store en
            memoria.
          </p>
        </div>
        <Link href="/tareas/nueva" className="button buttonPrimary">
          Nueva tarea
        </Link>
      </div>

      {data ? (
        <dl className={styles.stats} aria-label="Resumen de tareas">
          <div className={styles.stat}>
            <dt>Pendientes</dt>
            <dd>{data.stats.pendiente}</dd>
          </div>
          <div className={styles.stat}>
            <dt>En curso</dt>
            <dd>{data.stats.enCurso}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Completadas</dt>
            <dd>{data.stats.completada}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Vencidas</dt>
            <dd>{data.stats.vencidas}</dd>
          </div>
        </dl>
      ) : null}

      <TaskToolbar filters={filters} onChange={updateFilters} onClear={clearFilters} />

      {actionError ? (
        <div className="alert" role="alert">
          <p>{actionError}</p>
        </div>
      ) : null}

      {loading && !data ? <output className={styles.loading}>Cargando tareas…</output> : null}

      {error ? (
        <div className="alert" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="button buttonSecondary buttonSmall"
            onClick={() => setReloadToken((token) => token + 1)}
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {!error && data ? (
        <section
          aria-label="Lista de tareas"
          aria-busy={loading}
          data-compact={preferences.compact ? "true" : undefined}
        >
          <div className={styles.listHeader}>
            <output className={styles.count}>
              {data.tasks.length === 1 ? "1 tarea visible" : `${data.tasks.length} tareas visibles`}
            </output>
            {loading ? <output className={styles.updating}>Actualizando…</output> : null}
          </div>

          {data.tasks.length === 0 ? (
            <div className={styles.empty}>
              <h2>Sin tareas que mostrar</h2>
              <p>Prueba a cambiar los filtros o crea una tarea nueva.</p>
            </div>
          ) : (
            <ul className={`${styles.list} ${preferences.compact ? styles.listCompact : ""}`}>
              {data.tasks.map((task) => (
                <li key={task.id}>
                  <TaskCard
                    task={task}
                    now={referenceNow}
                    compact={preferences.compact}
                    busy={Boolean(pendingIds[task.id])}
                    onAdvance={handleAdvance}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
