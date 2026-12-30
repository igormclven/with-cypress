describe("Navegación", () => {
  beforeEach(() => {
    cy.resetDemo();
  });

  it("navega del inicio a la página Acerca de y vuelve", () => {
    cy.visit("/");
    cy.contains("h1", "Un tablero de tareas para aprender Cypress").should("be.visible");

    cy.contains("a", "Ver qué se prueba").click();

    cy.location("pathname").should("eq", "/about");
    cy.contains("h1", "Acerca de este ejemplo").should("be.visible");
    cy.get('a[href="/about"]').first().should("have.attr", "aria-current", "page");

    cy.contains("a", "Volver al inicio").click();
    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Un tablero de tareas para aprender Cypress").should("be.visible");
  });

  it("muestra el resumen del tablero y la navegación principal", () => {
    cy.visit("/");
    cy.contains("h2", "Resumen del tablero").should("be.visible");
    cy.get('dl[aria-label="Resumen de tareas"]').within(() => {
      cy.contains("Pendientes").should("be.visible");
      cy.contains("En curso").should("be.visible");
      cy.contains("Completadas").should("be.visible");
      cy.contains("Vencidas").should("be.visible");
    });

    cy.get('nav[aria-label="Navegación principal"]').within(() => {
      cy.contains("a", "Inicio").should("have.attr", "aria-current", "page");
      cy.contains("a", "Tareas").should("be.visible");
      cy.contains("a", "Ajustes").should("be.visible");
      cy.contains("a", "Acerca de").should("be.visible");
    });
  });

  it("muestra la página 404 para rutas desconocidas", () => {
    cy.visit("/ruta-que-no-existe", { failOnStatusCode: false });
    cy.contains("h1", "No encontramos esa página").should("be.visible");
    cy.contains("a", "Volver al inicio").click();
    cy.location("pathname").should("eq", "/");
  });
});
