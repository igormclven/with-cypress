import { DEFAULT_DEMO_ACCOUNT } from "../../src/lib/demo-accounts";

interface FixtureUser {
  email: string;
  password: string;
  name: string;
}

describe("Autenticación", () => {
  beforeEach(() => {
    cy.resetDemo();
  });

  it("redirige al login cuando se visita una ruta protegida", () => {
    cy.visit("/tareas");
    cy.location("pathname").should("eq", "/login");
    cy.location("search").should("contain", "next=");
    cy.contains("h1", "Iniciar sesión").should("be.visible");
  });

  it("valida el formulario y muestra el error de credenciales", () => {
    cy.visit("/login");
    cy.contains("button", "Entrar").click();
    cy.contains("p", "Introduce un correo válido.").should("be.visible");
    cy.contains("p", "Introduce tu contraseña.").should("be.visible");

    cy.get('input[name="email"]').type("ana@faro.dev");
    cy.get('input[name="password"]').type("incorrecta");
    cy.contains("button", "Entrar").click();

    cy.contains('[role="alert"]', "Correo o contraseña incorrectos.").should("be.visible");
    cy.location("pathname").should("eq", "/login");
  });

  it("inicia sesión con la cuenta demo, persiste la cookie y cierra sesión", () => {
    cy.visit("/tareas");
    cy.contains("button", "Rellenar credenciales de demo").click();
    cy.get('input[name="email"]').should("have.value", DEFAULT_DEMO_ACCOUNT.email);
    cy.get('input[name="password"]').should("have.value", DEFAULT_DEMO_ACCOUNT.password);

    cy.contains("button", "Entrar").click();

    cy.location("pathname").should("eq", "/tareas");
    cy.contains("h1", "Tablero de tareas").should("be.visible");
    cy.contains("header", "Ana Torres").should("be.visible");

    cy.reload();
    cy.contains("header", "Ana Torres").should("be.visible");

    cy.contains("button", "Cerrar sesión").click();
    cy.location("pathname").should("eq", "/");
    cy.contains("a", "Iniciar sesión").should("be.visible");

    cy.visit("/tareas");
    cy.location("pathname").should("eq", "/login");
  });

  it("reutiliza la sesión con cy.session y lee credenciales de un fixture", () => {
    cy.fixture("users.json").then((users: FixtureUser[]) => {
      const user = users[0]!;
      cy.login(user.email, user.password);
      cy.visit("/tareas");
      cy.contains("header", user.name).should("be.visible");
      cy.request("/api/session").its("body.user.email").should("eq", user.email);
      cy.logout();
      cy.request("/api/session").its("body.user").should("eq", null);
    });
  });
});
