describe("Filtros del tablero", () => {
  beforeEach(() => {
    cy.resetDemo();
    cy.login();
    cy.visit("/tareas");
    cy.contains("output", "9 tareas visibles").should("be.visible");
  });

  it("busca por texto ignorando acentos y mayúsculas", () => {
    cy.get("#task-search").type("MIGRACION A CYPRESS");
    cy.contains("output", "1 tarea visible").should("be.visible");
    cy.contains("article", "Revisar la guía de migración a Cypress 16").should("be.visible");

    cy.contains("button", "Limpiar filtros").click();
    cy.contains("output", "9 tareas visibles").should("be.visible");
    cy.get("#task-search").should("have.value", "");
  });

  it("combina filtros, muestra el estado vacío y los limpia", () => {
    cy.get("#filter-status").select("pendiente");
    cy.contains("output", "4 tareas visibles").should("be.visible");

    cy.get("#filter-priority").select("alta");
    cy.contains("output", "1 tarea visible").should("be.visible");
    cy.contains("article", "Revisar la guía de migración a Cypress 16").should("be.visible");

    cy.get("#task-search").type("no existe esta tarea");
    cy.contains("output", "0 tareas visibles").should("be.visible");
    cy.contains("h2", "Sin tareas que mostrar").should("be.visible");

    cy.contains("button", "Limpiar filtros").click();
    cy.contains("output", "9 tareas visibles").should("be.visible");
    cy.get("#filter-status").should("have.value", "todas");
    cy.get("#filter-priority").should("have.value", "todas");
    cy.get("#task-search").should("have.value", "");
  });

  it("ordena por prioridad y por más recientes", () => {
    cy.get("#filter-sort").select("priority");
    cy.get("article h3").first().should("contain", "Migrar el ejemplo a App Router");
    cy.get("article h3").last().should("contain", "Documentar la suite en /about");

    cy.get("#filter-sort").select("recent");
    cy.get("article h3").first().should("contain", "Preparar la demo de Cypress 16");
    cy.get("article h3").last().should("contain", "Migrar el ejemplo a App Router");
  });

  it("crea una tarea con cy.createTask y la encuentra con el buscador", () => {
    cy.createTask({ title: "Charla de Cypress en la universidad", priority: "alta" });
    cy.get("#task-search").type("universidad");
    cy.contains("output", "1 tarea visible").should("be.visible");
    cy.contains("article", "Charla de Cypress en la universidad").within(() => {
      cy.contains("Prioridad alta").should("be.visible");
    });
  });
});
