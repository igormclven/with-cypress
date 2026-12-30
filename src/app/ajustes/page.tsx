import type { Metadata } from "next";

import { SettingsPanel } from "@/components/settings-panel";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Ajustes",
};

export default function SettingsPage() {
  return (
    <div className={styles.wrapper}>
      <header>
        <p className={styles.eyebrow}>Preferencias locales</p>
        <h1 className={styles.title}>Ajustes</h1>
        <p className={styles.lead}>
          Estas preferencias viven solo en tu navegador. Cypress las usa para demostrar{" "}
          <code>localStorage</code>, persistencia entre recargas y valores por defecto en
          formularios.
        </p>
      </header>
      <SettingsPanel />
    </div>
  );
}
