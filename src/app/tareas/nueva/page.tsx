import type { Metadata } from "next";
import Link from "next/link";

import { NewTaskForm } from "@/components/new-task-form";
import { requireUser } from "@/lib/auth";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Nueva tarea",
};

export const dynamic = "force-dynamic";

export default async function NewTaskPage() {
  await requireUser("/tareas/nueva");

  return (
    <div className={styles.wrapper}>
      <Link href="/tareas" className={styles.back}>
        ← Volver al tablero
      </Link>
      <header>
        <h1 className={styles.title}>Nueva tarea</h1>
        <p className={styles.lead}>
          La prioridad inicial viene de tus preferencias guardadas en este navegador.
        </p>
      </header>
      <NewTaskForm />
    </div>
  );
}
