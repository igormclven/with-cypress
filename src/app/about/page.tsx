import type { Metadata } from "next";
import Link from "next/link";

import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "Acerca de este ejemplo",
};

const STACK = [
  ["Next.js", "16.5.3 · App Router y Turbopack"],
  ["React", "19.3.1"],
  ["TypeScript", "7.1.2 en modo estricto"],
  ["Cypress", "16.7.0 · E2E, Component Testing y cy.task"],
  ["Vitest", "5.1.2 + Testing Library para lógica y componentes"],
  ["Calidad", "Oxlint 1.100.0 y Oxfmt 0.85.0"],
  ["Runtime", "Node.js 26.14.0 y npm 12.2.3"],
];

const TEST_MAP = [
  ["Navegación y smoke test", "cypress/e2e/navigation.cy.ts"],
  ["Login, cy.session y comando cy.login()", "cypress/e2e/auth.cy.ts"],
  ["CRUD, validación y confirmación de borrado", "cypress/e2e/tasks-crud.cy.ts"],
  ["Búsqueda, filtros, orden y estado vacío", "cypress/e2e/board-filters.cy.ts"],
  ["cy.intercept, fixtures, latencia y errores de red", "cypress/e2e/network-states.cy.ts"],
  ["cy.clock y fechas relativas deterministas", "cypress/e2e/clock.cy.ts"],
  ["Contratos de API con cy.request", "cypress/e2e/api.cy.ts"],
  ["localStorage, tema y preferencias", "cypress/e2e/settings.cy.ts"],
  ["Viewport móvil y escritorio", "cypress/e2e/responsive.cy.ts"],
  ["Component Testing con cy.mount y espías", "cypress/component/*.cy.tsx"],
  ["Lógica pura, store y componentes con Vitest", "tests/*.test.{ts,tsx}"],
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>with-cypress · 2022 → 2026</p>
        <h1 className={styles.title}>Acerca de este ejemplo</h1>
        <p className={styles.lead}>
          Este repositorio empezó como el ejemplo oficial <code>with-cypress</code> de Next.js en
          2022: Pages Router en JavaScript, React 17 y Cypress 8. Hoy es un tablero de tareas en
          español que enseña Cypress 16 sobre Next.js 16 App Router, React 19 y TypeScript 7.
        </p>
      </header>

      <section className={styles.panel} aria-labelledby="stack-heading">
        <h2 id="stack-heading">Stack actualizado</h2>
        <ul className={styles.stackList}>
          {STACK.map(([name, detail]) => (
            <li key={name}>
              <strong>{name}</strong> {detail}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.panel} aria-labelledby="tests-heading">
        <h2 id="tests-heading">Qué demuestra cada parte de la suite</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Función de Cypress o Vitest</th>
                <th scope="col">Dónde se ve</th>
              </tr>
            </thead>
            <tbody>
              {TEST_MAP.map(([feature, location]) => (
                <tr key={location}>
                  <td>{feature}</td>
                  <td>
                    <code>{location}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>
          Los comandos personalizados <code>cy.login()</code>, <code>cy.logout()</code>,{" "}
          <code>cy.createTask()</code> y <code>cy.resetDemo()</code> viven en{" "}
          <code>cypress/support/commands.ts</code>; el task <code>resetDemo</code> se registra en{" "}
          <code>setupNodeEvents</code> dentro de <code>cypress.config.ts</code>.
        </p>
      </section>

      <section className={styles.panel} aria-labelledby="commands-heading">
        <h2 id="commands-heading">Comandos principales</h2>
        <div className={styles.commands}>
          <div>
            <code>npm run dev</code>
            <span>Servidor de desarrollo en http://localhost:3000</span>
          </div>
          <div>
            <code>npm run check</code>
            <span>Formato, lint, tipos, Vitest y build de producción</span>
          </div>
          <div>
            <code>npm run test:e2e</code>
            <span>Build + servidor en el puerto 3100 + Cypress E2E</span>
          </div>
          <div>
            <code>npm run test:component</code>
            <span>Cypress Component Testing con cy.mount</span>
          </div>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="migration-heading">
        <h2 id="migration-heading">Migración 2022 → 2026</h2>
        <ul className={styles.migrationList}>
          <li>Pages Router en JavaScript → App Router en TypeScript estricto.</li>
          <li>
            <code>next: &quot;latest&quot;</code> y React 17 → Next.js 16.5.3 y React 19.3.1 con
            versiones fijadas.
          </li>
          <li>
            Cypress 8 (<code>cypress.json</code>, <code>integration/</code>, <code>plugins/</code>)
            → Cypress 16 (<code>cypress.config.ts</code>, <code>cypress/e2e/</code>,{" "}
            <code>setupNodeEvents</code>).
          </li>
          <li>
            Una prueba de navegación → suite E2E, Component Testing, Vitest, fixtures y CI en GitHub
            Actions.
          </li>
          <li>
            README boilerplate en inglés → documentación en español y demo interactiva propia.
          </li>
        </ul>
      </section>

      <div className={styles.actions}>
        <Link href="/tareas" className="button buttonPrimary">
          Abrir el tablero
        </Link>
        <Link href="/" className="button buttonSecondary">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
