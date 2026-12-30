import { PREFERENCES_STORAGE_KEY } from "../../src/lib/preferences";

describe("Ajustes y localStorage", () => {
  beforeEach(() => {
    cy.resetDemo();
  });

  it("guarda tema, prioridad y vista compacta y los mantiene tras recargar", () => {
    cy.visit("/ajustes");
    cy.contains("h1", "Ajustes").should("be.visible");

    cy.get("#theme-dark").check();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("#default-priority").select("alta");
    cy.get("#compact-board").check();

    cy.reload();

    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("#default-priority").should("have.value", "alta");
    cy.get("#compact-board").should("be.checked");

    cy.window().then((window) => {
      const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
      expect(raw, "preferencias guardadas").to.be.a("string");
      expect(JSON.parse(raw ?? "{}")).to.deep.equal({
        theme: "dark",
        defaultPriority: "alta",
        compact: true,
      });
    });
  });

  it("usa la prioridad por defecto en el formulario y la vista compacta en el tablero", () => {
    cy.login();
    cy.visit("/ajustes");
    cy.get("#default-priority").select("alta");
    cy.get("#compact-board").check();

    cy.visit("/tareas/nueva");
    cy.get('select[name="priority"]').should("have.value", "alta");

    cy.visit("/tareas");
    cy.contains("output", "9 tareas visibles").should("be.visible");
    cy.get('section[aria-label="Lista de tareas"]').should("have.attr", "data-compact", "true");
    cy.get("article").first().should("have.attr", "data-compact", "true");
  });

  it("restaura las preferencias predeterminadas", () => {
    cy.visit("/ajustes");
    cy.get("#theme-dark").check();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("#compact-board").check();

    cy.contains("button", "Restaurar preferencias").click();

    cy.get("html").should("not.have.attr", "data-theme");
    cy.get("#default-priority").should("have.value", "media");
    cy.get("#compact-board").should("not.be.checked");
    cy.window().then((window) => {
      const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
      expect(JSON.parse(raw ?? "{}")).to.deep.equal({
        theme: "system",
        defaultPriority: "media",
        compact: false,
      });
    });
  });
});
