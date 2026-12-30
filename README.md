# Faro — Next.js 16 + Cypress 16

Demo en español basada en el ejemplo oficial `with-cypress` de Next.js. El repositorio original de 2022 era el boilerplate de `create-next-app` con Pages Router, JavaScript, React 17 y Cypress 8; esta versión lo migra a Next.js 16 App Router, React 19, TypeScript 7 y Cypress 16, y lo extiende con un tablero de tareas pensado para enseñar pruebas E2E, de componente y de API.

## Stack

- Node.js `26.14.0` y npm `12.2.3`
- Next.js `16.5.3` con App Router y Turbopack
- React `19.3.1` y TypeScript `7.1.2`
- Cypress `16.7.0` para E2E y Component Testing
- `start-server-and-test` `3.0.13` para levantar el build en el puerto `3100`
- Vitest `5.1.2` + Testing Library para lógica y componentes rápidos
- Oxlint `1.100.0` y Oxfmt `0.85.0`

Las versiones están fijadas en `package.json`, `.nvmrc` y `.node-version`.

## Requisitos

- Node.js `26.14.0` (Cypress 16 admite Node 22, 24 o 26+)
- npm `12.2.3`
- Chrome, Chromium o Edge para ejecutar Cypress como recomienda su documentación; Firefox también funciona. Cypress 16 marca Electron como navegador deprecado.

Si usas otra versión compatible de Node:

```bash
nvm install
nvm use
npm ci
```

El binario de Cypress se descarga al instalar. Si tu entorno bloquea los scripts de instalación, ejecuta `npx cypress install`.

## Puesta en marcha

```bash
npm run dev
```

Abre <http://localhost:3000>.

Cuentas de demostración:

| Persona    | Correo          | Contraseña |
| ---------- | --------------- | ---------- |
| Ana Torres | `ana@faro.dev`  | `faro1234` |
| Luis Gómez | `luis@faro.dev` | `faro1234` |

El botón **Rellenar credenciales de demo** del login rellena la cuenta de Ana.

## Funcionalidades

- Inicio con resumen del tablero calculado en el servidor.
- Login con cookie `httpOnly`, rutas protegidas y redirección con `next`.
- Tablero de tareas con búsqueda, filtros por estado y prioridad, orden y estado vacío.
- Crear, editar, avanzar de estado y eliminar tareas con confirmación.
- Validación compartida entre cliente y servidor y errores de API visibles.
- Estados de carga y error con botón **Reintentar**.
- Ajustes guardados en `localStorage`: tema claro/oscuro/sistema, prioridad por defecto y vista compacta.
- Página `/about` con el mapa de la suite, los comandos y la migración 2022 → 2026.

## Scripts

| Comando                       | Descripción                                                                 |
| ----------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`                 | Servidor de desarrollo en `http://localhost:3000`.                          |
| `npm run build`               | Build de producción.                                                        |
| `npm run start`               | Sirve el build en `http://localhost:3000`.                                  |
| `npm run start:test`          | Sirve el build en `http://127.0.0.1:3100` para las pruebas E2E.             |
| `npm run typecheck`           | Genera tipos de rutas y ejecuta TypeScript sin emitir.                      |
| `npm run lint`                | Oxlint.                                                                     |
| `npm run format`              | Oxfmt en modo escritura.                                                    |
| `npm run format:check`        | Comprueba formato sin modificar archivos.                                   |
| `npm test`                    | Vitest (lógica, store y componentes con Testing Library).                   |
| `npm run test:watch`          | Vitest en modo observador.                                                  |
| `npm run test:e2e`            | Build + `start:test` + Cypress E2E en el puerto `3100`.                     |
| `npm run test:e2e:run`        | Solo `cypress run --e2e` contra un servidor ya levantado en el puerto 3100. |
| `npm run test:e2e:open`       | Build + servidor + interfaz de Cypress para E2E.                            |
| `npm run test:component`      | Cypress Component Testing en modo headless.                                 |
| `npm run test:component:open` | Abre la interfaz de Cypress en modo componente.                             |
| `npm run cypress:open`        | Abre la interfaz de Cypress (para E2E usa `test:e2e:open`).                 |
| `npm run check`               | Formato, lint, tipos, Vitest y build.                                       |

Para elegir navegador en E2E, levanta el build en una terminal y lanza Cypress en otra:

```bash
npm run build
npm run start:test
# en otra terminal
npm run test:e2e:run -- --browser chrome
```

## Pruebas

La suite se reparte en tres capas:

### E2E (`cypress/e2e`)

| Spec                   | Qué demuestra                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `navigation.cy.ts`     | Flujo original Inicio → Acerca de, resumen del tablero, navegación y 404.                       |
| `auth.cy.ts`           | Redirección de ruta protegida, validación del login, cookie persistente, logout, `cy.session`.  |
| `tasks-crud.cy.ts`     | Crear con validación, editar, eliminar con confirmación y avanzar estados desde el tablero.     |
| `board-filters.cy.ts`  | Búsqueda sin acentos, filtros combinados, orden, estado vacío y `cy.createTask()`.              |
| `network-states.cy.ts` | `cy.intercept` con latencia, error 500, reintento, fixtures, fallo al crear y errores 422.      |
| `clock.cy.ts`          | `cy.clock` con fechas fijas y fixtures para etiquetas como «Vence hoy» o «Vencida hace 3 días». |
| `api.cy.ts`            | Contratos con `cy.request`: 401, login, CRUD, 422, 404 y reset de datos.                        |
| `settings.cy.ts`       | `localStorage`, tema, recarga, prioridad por defecto, vista compacta y restauración.            |
| `responsive.cy.ts`     | Móvil a 375 px sin desbordamiento horizontal y escritorio a 1440 px.                            |

### Component Testing (`cypress/component`)

| Spec                  | Qué demuestra                                                                  |
| --------------------- | ------------------------------------------------------------------------------ |
| `task-card.cy.tsx`    | `cy.mount`, badges, vencimiento, espía de `onAdvance` y modo compacto con CSS. |
| `task-form.cy.tsx`    | Validación en cliente, normalización, errores del servidor y modo edición.     |
| `task-toolbar.cy.tsx` | Componente controlado con estado real y callbacks espiados.                    |

`cypress/support/component-index.html` incluye el ancla `#__next_css__DO_NOT_USE__` que Next.js necesita para inyectar CSS en Component Testing. El devServer usa `framework: "next"` y `bundler: "webpack"`, porque Cypress todavía no soporta Turbopack para componentes.

### Unitarias (`tests`)

Vitest cubre la lógica pura de fechas, filtros, orden y validación (`tasks.test.ts`), el store en memoria y las sesiones (`store.test.ts`), las preferencias y el script de tema (`preferences.test.ts`) y un render de `TaskCard` con Testing Library (`task-card.test.tsx`).

### Comandos y fixtures

- `cy.login()`, `cy.logout()`, `cy.createTask()` y `cy.resetDemo()` están tipados en `cypress/support/commands.ts`.
- `cy.login()` envuelve el login con `cy.session` para cachear la cookie entre tests.
- `cy.resetDemo()` llama al task de Node `resetDemo`, registrado en `setupNodeEvents` dentro de `cypress.config.ts`, que hace `POST /api/test/reset`.
- Los fixtures viven en `cypress/fixtures`: `tasks.json` para respuestas interceptadas y `users.json` para credenciales.

## Arquitectura

```text
src/
  app/
    layout.tsx              # Layout raíz, header, provider de preferencias y tema inicial
    page.tsx                # Inicio con resumen del tablero
    about/page.tsx          # Documentación del ejemplo y la suite
    login/page.tsx          # Página de login; resuelve ?next=
    tareas/                 # Tablero, nueva tarea y detalle/edición
    ajustes/page.tsx        # Preferencias locales
    api/
      session/route.ts      # GET/POST/DELETE de sesión con cookie httpOnly
      tasks/route.ts        # GET con filtros y POST con validación
      tasks/[id]/route.ts   # GET, PATCH y DELETE
      test/reset/route.ts   # Reinicia el store en memoria
  components/               # TaskBoard, TaskCard, TaskForm, TaskToolbar, TaskDetail, LoginForm, SettingsPanel...
  lib/
    tasks.ts                # Fechas, filtros, orden, estadísticas y validación (compartida)
    store.ts                # Store en memoria con seed y sesiones (solo servidor)
    auth.ts                 # Helpers de sesión y rutas protegidas
    preferences.ts          # Preferencias y store externo para useSyncExternalStore
    use-client-now.ts       # Fecha del navegador tras hidratar (compatible con cy.clock)
cypress/
  e2e/                      # Specs E2E
  component/                # Specs de componente
  fixtures/                 # tasks.json y users.json
  support/                  # Comandos, soporte E2E y de componentes
tests/                      # Vitest + Testing Library
```

### API

| Método | Endpoint          | Descripción                                              |
| ------ | ----------------- | -------------------------------------------------------- |
| GET    | `/api/session`    | Usuario actual o `null`.                                 |
| POST   | `/api/session`    | Login con `{ email, password }` y cookie `httpOnly`.     |
| DELETE | `/api/session`    | Cierra la sesión.                                        |
| GET    | `/api/tasks`      | Lista filtrada (`q`, `status`, `priority`, `sort`).      |
| POST   | `/api/tasks`      | Crea una tarea; `422` con `fieldErrors` si no es válida. |
| GET    | `/api/tasks/:id`  | Detalle de una tarea.                                    |
| PATCH  | `/api/tasks/:id`  | Actualización parcial validada.                          |
| DELETE | `/api/tasks/:id`  | Elimina una tarea.                                       |
| POST   | `/api/test/reset` | Reinicia las tareas de demo (no cierra sesiones).        |

## Migración 2022 → 2026

| Área         | Antes (2022)                                            | Ahora (2026)                                                               |
| ------------ | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Rutas        | Pages Router (`pages/index.js`, `pages/about.js`)       | App Router en `src/app`                                                    |
| Lenguaje     | JavaScript                                              | TypeScript 7 estricto                                                      |
| React        | `17.0.2`                                                | `19.3.1`                                                                   |
| Next.js      | `"latest"` sin fijar                                    | `16.5.3` fijado                                                            |
| Cypress      | `8.2.0` con `cypress.json`, `integration/` y `plugins/` | `16.7.0` con `cypress.config.ts`, `e2e/`, `component/` y `setupNodeEvents` |
| Pruebas      | Una prueba de navegación                                | E2E + Component Testing + Vitest + fixtures + CI                           |
| Servidor E2E | `start-server-and-test 1.13.1`                          | `3.0.13` con build de producción en el puerto `3100`                       |
| Calidad      | Sin lint, formato, tipos ni CI                          | Oxlint, Oxfmt, `tsc --noEmit`, Vitest y GitHub Actions                     |
| Datos        | Página estática de `create-next-app`                    | App «Faro» con login, CRUD, filtros, ajustes y API en memoria              |

Notas de Cypress 16 tenidas en cuenta:

- `cypress.json`, el archivo de plugins y la carpeta `integration/` desaparecieron hace varias versiones mayores; ahora todo se configura en `cypress.config.ts`.
- `Cypress.env()` y `cy.exec()` fueron eliminados en Cypress 16; este ejemplo usa `setupNodeEvents` + `cy.task` y no necesita variables de entorno.
- Electron está deprecado como navegador de pruebas; CI usa Chrome y los scripts permiten `--browser`.
- En Chrome, Chromium y Edge, Cypress 16 intercepta en la red nativa del navegador; las pruebas de `cy.intercept` comprueban comportamiento de la aplicación (cuerpo, estado, UI) y no detalles de transporte como `content-encoding` o `httpVersion`.
- Component Testing con Next.js 16 requiere webpack; el build normal de la app sigue usando Turbopack.

## CI

`.github/workflows/ci.yml` define dos jobs:

- **Calidad y unitarias**: `npm ci`, formato, lint, tipos, Vitest y build.
- **Cypress E2E y componentes**: E2E contra `start:test` en Chrome con `cypress-io/github-action` y después `cypress run --component --browser chrome`. Si algo falla se suben las capturas de Cypress como artefacto (los vídeos están desactivados en la configuración).

## Límites de la demo

- El store y las sesiones viven en memoria del proceso de Next.js: se reinician al arrancar el servidor y no se comparten entre instancias serverless. Para un despliegue real en Vercel haría falta una base de datos o mover el estado al cliente.
- Las credenciales son públicas a propósito y la cookie de sesión no lleva `secure`, porque la demo se prueba por HTTP local.
- `POST /api/test/reset` está siempre disponible para que las pruebas y la demo puedan restaurar los datos.

## Créditos

Basado en el ejemplo oficial [`with-cypress`](https://github.com/vercel/next.js/tree/canary/examples/with-cypress) de Next.js y en la [documentación y guía de migración de Cypress](https://docs.cypress.io/app/references/migration-guide). La aplicación «Faro» y su suite son propias de este repositorio.
