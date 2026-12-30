describe("Fechas con cy.clock", () => {
  beforeEach(() => {
    cy.resetDemo();
    cy.login();
  });

  it("calcula etiquetas relativas con el reloj congelado y un fixture", () => {
    cy.clock(new Date(2026, 5, 15, 10, 0, 0).getTime(), ["Date"]);
    cy.intercept("GET", "/api/tasks*", { fixture: "tasks.json" }).as("tasks");

    cy.visit("/tareas");
    cy.wait("@tasks");
    cy.contains("output", "5 tareas visibles").should("be.visible");

    cy.contains("article", "Tarea vencida del fixture").within(() => {
      cy.contains("Vencida hace 3 días")
        .should("be.visible")
        .and("have.attr", "data-overdue", "true");
    });
    cy.contains("article", "Tarea para hoy").within(() => {
      cy.contains("Vence hoy").should("be.visible");
    });
    cy.contains("article", "Tarea para mañana").within(() => {
      cy.contains("Vence mañana").should("be.visible");
    });
    cy.contains("article", "Tarea de la próxima semana").within(() => {
      cy.contains("Vence en 7 días").should("be.visible");
    });
    cy.contains("article", "Tarea sin fecha").within(() => {
      cy.contains("Sin fecha").should("be.visible");
      cy.contains("Completada").should("be.visible");
    });
  });

  it("muestra la fecha límite de una tarea recién creada", () => {
    cy.visit("/tareas/nueva");
    cy.get('input[name="title"]').type("Tarea con fecha");
    cy.get('input[name="dueDate"]').type("2026-06-20");
    cy.contains("button", "Crear tarea").click();

    cy.location("pathname").should("eq", "/tareas");
    cy.contains("article", "Tarea con fecha").within(() => {
      cy.contains("20 jun").should("be.visible");
    });
  });
});
