import Link from "next/link";

import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.wrapper}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>No encontramos esa página</h1>
      <p className={styles.lead}>
        Puede que el enlace ya no exista o que la tarea se haya eliminado del tablero.
      </p>
      <div className={styles.actions}>
        <Link href="/tareas" className="button buttonPrimary">
          Ir al tablero
        </Link>
        <Link href="/" className="button buttonSecondary">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
