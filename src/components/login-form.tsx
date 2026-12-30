"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { DEFAULT_DEMO_ACCOUNT, DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import type { ApiError } from "@/lib/types";

import { BeaconMark } from "./beacon-mark";
import styles from "./login-form.module.css";

interface LoginFormProps {
  nextPath: string;
}

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function fillDemoCredentials() {
    setEmail(DEFAULT_DEMO_ACCOUNT.email);
    setPassword(DEFAULT_DEMO_ACCOUNT.password);
    setFieldErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors: LoginFieldErrors = {};
    if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Introduce un correo válido.";
    if (password === "") errors.password = "Introduce tu contraseña.";
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as ApiError | null;
        setFormError(body?.error ?? "No se pudo iniciar sesión.");
        return;
      }
      router.replace(nextPath);
      router.refresh();
    } catch {
      setFormError("No se pudo conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="login-heading">
        <div className={styles.heading}>
          <BeaconMark size={40} />
          <div>
            <p className={styles.eyebrow}>Cuenta de demostración</p>
            <h1 id="login-heading" className={styles.title}>
              Iniciar sesión
            </h1>
          </div>
        </div>
        <p className={styles.lead}>
          Entra para gestionar el tablero. La sesión usa una cookie httpOnly y se demuestra con{" "}
          <code>cy.session</code>.
        </p>

        {formError ? (
          <div className="alert" role="alert">
            <p>{formError}</p>
          </div>
        ) : null}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="label" htmlFor="login-email">
              Correo electrónico
            </label>
            <input
              id="login-email"
              name="email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setFieldErrors((current) => ({ ...current, email: undefined }));
              }}
              aria-invalid={fieldErrors.email ? "true" : undefined}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              placeholder="ana@faro.dev"
            />
            {fieldErrors.email ? (
              <p id="login-email-error" className="fieldError" role="alert">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label className="label" htmlFor="login-password">
              Contraseña
            </label>
            <input
              id="login-password"
              name="password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }}
              aria-invalid={fieldErrors.password ? "true" : undefined}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              placeholder="faro1234"
            />
            {fieldErrors.password ? (
              <p id="login-password-error" className="fieldError" role="alert">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <button type="submit" className="button buttonPrimary" disabled={pending}>
            {pending ? "Entrando…" : "Entrar"}
          </button>
        </form>

        <div className={styles.demoBox}>
          <p className={styles.demoTitle}>Cuentas de demostración</p>
          <ul className={styles.demoList}>
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.id}>
                <strong>{account.name}</strong> · {account.email} · {account.password}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="button buttonSecondary buttonSmall"
            onClick={fillDemoCredentials}
          >
            Rellenar credenciales de demo
          </button>
        </div>
      </section>

      <aside className={styles.aside} aria-label="Por qué hay un login">
        <h2 className={styles.asideTitle}>¿Por qué un login en un ejemplo de Cypress?</h2>
        <p>
          Porque permite enseñar una sesión real: el formulario envía las credenciales a{" "}
          <code>POST /api/session</code>, el servidor responde con una cookie httpOnly y las rutas
          protegidas redirigen a <code>/login</code> cuando no hay sesión.
        </p>
        <p>
          En las pruebas E2E, el comando <code>cy.login()</code> envuelve el inicio de sesión con{" "}
          <code>cy.session</code> para reutilizar la cookie entre tests y mantener cada prueba
          aislada.
        </p>
      </aside>
    </div>
  );
}
