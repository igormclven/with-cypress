import { DEFAULT_DEMO_ACCOUNT } from "../../src/lib/demo-accounts";
import type { Priority, Task as FaroTask, TaskStatus } from "../../src/lib/types";

export interface CreateTaskOverrides {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  dueDate?: string | null;
}

interface TaskResponse {
  task: FaroTask;
}

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Inicia sesión vía API y cachea la cookie con cy.session.
       * @example cy.login()
       */
      login(email?: string, password?: string): Chainable<void>;
      /**
       * Cierra la sesión actual en el servidor.
       */
      logout(): Chainable<void>;
      /**
       * Crea una tarea con cy.request y devuelve la tarea creada.
       */
      createTask(overrides?: CreateTaskOverrides): Chainable<FaroTask>;
      /**
       * Reinicia el store en memoria usando el task de Node "resetDemo".
       */
      resetDemo(): Chainable<void>;
    }
  }
}

Cypress.Commands.add(
  "login",
  (email = DEFAULT_DEMO_ACCOUNT.email, password = DEFAULT_DEMO_ACCOUNT.password) => {
    cy.session([email, password], () => {
      cy.request({
        method: "POST",
        url: "/api/session",
        body: { email, password },
      })
        .its("status")
        .should("eq", 200);
    });
  },
);

Cypress.Commands.add("logout", () => {
  cy.request({ method: "DELETE", url: "/api/session" }).its("status").should("eq", 204);
});

Cypress.Commands.add("createTask", (overrides: CreateTaskOverrides = {}) => {
  const payload = {
    title: "Tarea creada con cy.createTask",
    description: "Creada desde un comando personalizado con cy.request.",
    status: "pendiente" as const,
    priority: "media" as const,
    dueDate: null,
    ...overrides,
  };

  return cy
    .request({
      method: "POST",
      url: "/api/tasks",
      body: payload,
    })
    .then((response) => {
      expect(response.status, "POST /api/tasks").to.eq(201);
      return (response.body as TaskResponse).task;
    });
});

Cypress.Commands.add("resetDemo", () => {
  cy.task("resetDemo", undefined, { log: false });
});
