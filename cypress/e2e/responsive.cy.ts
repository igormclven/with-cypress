describe("Diseño responsive", () => {
  beforeEach(() => {
    cy.resetDemo();
    cy.login();
  });

  it("funciona en móvil a 375 px sin desbordamiento horizontal", () => {
    cy.viewport(375, 812);
    cy.visit("/");
    cy.contains("h1", "Un tablero de tareas para aprender Cypress").should("be.visible");
    cy.contains("a", "Abrir el tablero").should("be.visible");

    cy.visit("/tareas");
    cy.contains("output", "9 tareas visibles").should("be.visible");
    cy.contains("article", "Preparar la demo de Cypress 16").should("be.visible");
    cy.contains("a", "Nueva tarea").should("be.visible");

    cy.document().then((document) => {
      expect(document.documentElement.scrollWidth, "ancho del documento").to.be.at.most(375);
    });
  });

  it("funciona en escritorio a 1440 px", () => {
    cy.viewport(1440, 900);
    cy.visit("/about");
    cy.contains("h1", "Acerca de este ejemplo").should("be.visible");
    cy.contains("td", "cypress/e2e/api.cy.ts").should("be.visible");
  });
});
