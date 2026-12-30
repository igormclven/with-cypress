function isoDateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

describe("CRUD de tareas", () => {
  beforeEach(() => {
    cy.resetDemo();
    cy.login();
  });

  it("muestra el tablero y crea una tarea con validación en cliente", () => {
    cy.visit("/tareas");
    cy.contains("h1", "Tablero de tareas").should("be.visible");
    cy.contains("output", "9 tareas visibles").should("be.visible");

    cy.contains("a", "Nueva tarea").click();
    cy.location("pathname").should("eq", "/tareas/nueva");
    cy.contains("h1", "Nueva tarea").should("be.visible");

    cy.contains("button", "Crear tarea").click();
    cy.contains("p", "El título es obligatorio.").should("be.visible");
    cy.location("pathname").should("eq", "/tareas/nueva");

    cy.get('input[name="title"]').type("Preparar charla de Cypress");
    cy.get('textarea[name="description"]').type("Demostrar cy.intercept y cy.clock en vivo.");
    cy.get('select[name="priority"]').select("alta");
    cy.get('input[name="dueDate"]').type(isoDateOffset(5));

    cy.contains("button", "Crear tarea").click();

    cy.location("pathname").should("eq", "/tareas");
    cy.contains("output", "10 tareas visibles").should("be.visible");
    cy.contains("article", "Preparar charla de Cypress").within(() => {
      cy.contains("Pendiente").should("be.visible");
      cy.contains("Prioridad alta").should("be.visible");
    });
  });

  it("edita una tarea, guarda los cambios y la elimina con confirmación", () => {
    cy.visit("/tareas");
    cy.contains("article a", "Revisar la guía de migración a Cypress 16").click();
    cy.location("pathname").should("eq", "/tareas/t-2");
    cy.contains("h1", "Revisar la guía de migración a Cypress 16").should("be.visible");

    cy.get('input[name="title"]').clear().type("Revisar la guía de migración (actualizada)");
    cy.get('select[name="status"]').select("completada");
    cy.get('select[name="priority"]').select("baja");
    cy.contains("button", "Guardar cambios").click();

    cy.contains("output", "Cambios guardados.").should("be.visible");
    cy.contains("h1", "Revisar la guía de migración (actualizada)").should("be.visible");

    cy.visit("/tareas");
    cy.contains("article", "Revisar la guía de migración (actualizada)").within(() => {
      cy.contains("Completada").should("be.visible");
      cy.contains("Prioridad baja").should("be.visible");
    });

    cy.contains("article a", "Revisar la guía de migración (actualizada)").click();
    cy.contains("button", "Eliminar tarea").click();
    cy.contains("p", "¿Seguro que quieres eliminar").should("be.visible");
    cy.contains("button", "Cancelar").click();
    cy.contains("p", "¿Seguro que quieres eliminar").should("not.exist");

    cy.contains("button", "Eliminar tarea").click();
    cy.contains("button", "Sí, eliminar tarea").click();

    cy.location("pathname").should("eq", "/tareas");
    cy.contains("output", "8 tareas visibles").should("be.visible");
    cy.contains("article a", "Revisar la guía de migración (actualizada)").should("not.exist");
  });

  it("avanza el estado de una tarea desde el tablero", () => {
    cy.visit("/tareas");
    const title = "Configurar el workflow de CI";

    cy.contains("article", title).within(() => {
      cy.contains("button", "Empezar").click();
    });
    cy.contains("article", title).within(() => {
      cy.contains("En curso").should("be.visible");
      cy.contains("button", "Completar").click();
    });
    cy.contains("article", title).within(() => {
      cy.contains("Completada").should("be.visible");
      cy.contains("button", "Reabrir").click();
    });
    cy.contains("article", title).within(() => {
      cy.contains("Pendiente").should("be.visible");
    });
    cy.request("/api/tasks/t-3").its("body.task.status").should("eq", "pendiente");
  });
});
