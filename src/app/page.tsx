import Link from "next/link";

import { BeaconMark } from "@/components/beacon-mark";
import { listTasks } from "@/lib/store";
import { DEFAULT_FILTERS } from "@/lib/tasks";

import styles from "./page.module.css";

export default function HomePage() {
  const { stats } = listTasks(DEFAULT_FILTERS);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <BeaconMark size={22} />
            Next.js 16 · React 19 · Cypress 16
          </p>
          <h1 className={styles.title}>
            Un tablero de tareas para aprender Cypress de punta a punta.
          </h1>
          <p className={styles.lead}>
            Faro es un ejemplo pequeño y real: tiene login, CRUD, filtros, ajustes y una API propia.
            Cada función existe para que una prueba de Cypress tenga algo interesante que demostrar.
          </p>
          <div className={styles.actions}>
            <Link href="/tareas" className="button buttonPrimary">
              Abrir el tablero
            </Link>
            <Link href="/about" className="button buttonSecondary">
              Ver qué se prueba
            </Link>
          </div>
        </div>

        <div className={styles.statsCard}>
          <h2 className={styles.statsTitle}>Resumen del tablero</h2>
          <dl className={styles.statsGrid} aria-label="Resumen de tareas">
            <div className={styles.stat}>
              <dt>Pendientes</dt>
              <dd>{stats.pendiente}</dd>
            </div>
            <div className={styles.stat}>
              <dt>En curso</dt>
              <dd>{stats.enCurso}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Completadas</dt>
              <dd>{stats.completada}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Vencidas</dt>
              <dd>{stats.vencidas}</dd>
            </div>
          </dl>
          <p className={styles.statsNote}>
            Datos en memoria: se reinician al arrancar el servidor y con{" "}
            <code>POST /api/test/reset</code>.
          </p>
        </div>
      </section>

      <section className={styles.features} aria-labelledby="features-heading">
        <h2 id="features-heading" className={styles.featuresTitle}>
          Tres capas de pruebas, un solo ejemplo
        </h2>
        <div className={styles.featureGrid}>
          <article className={styles.feature}>
            <span className="badge" data-tone="accent">
              E2E
            </span>
            <h3>Flujos reales en el navegador</h3>
            <p>
              Login con <code>cy.session</code>, CRUD de tareas, filtros, respuestas simuladas con{" "}
              <code>cy.intercept</code> y fechas controladas con <code>cy.clock</code>.
            </p>
          </article>
          <article className={styles.feature}>
            <span className="badge" data-tone="info">
              Componentes
            </span>
            <h3>Piezas montadas con cy.mount</h3>
            <p>
              TaskCard, TaskForm y TaskToolbar se prueban aisladas con espías y stubs, sin levantar
              la aplicación completa.
            </p>
          </article>
          <article className={styles.feature}>
            <span className="badge" data-tone="success">
              API y lógica
            </span>
            <h3>Contratos y estado en memoria</h3>
            <p>
              <code>cy.request</code> valida los Route Handlers, <code>cy.task</code> reinicia los
              datos y Vitest cubre la lógica pura.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
