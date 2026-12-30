interface FixtureUser {
  email: string;
  name: string;
  password: string;
}

describe("API con cy.request", () => {
  beforeEach(() => {
    cy.resetDemo();
  });

  it("protege los endpoints de tareas sin sesión", () => {
    cy.request({ url: "/api/tasks", failOnStatusCode: false }).its("status").should("eq", 401);
    cy.request({
      method: "POST",
      url: "/api/tasks",
      body: { title: "Sin sesión" },
      failOnStatusCode: false,
    })
      .its("status")
      .should("eq", 401);
    cy.request({
      method: "PATCH",
      url: "/api/tasks/t-1",
      body: { status: "completada" },
      failOnStatusCode: false,
    })
      .its("status")
      .should("eq", 401);
    cy.request({ method: "DELETE", url: "/api/tasks/t-1", failOnStatusCode: false })
      .its("status")
      .should("eq", 401);
  });

  it("inicia y cierra sesión mediante la API", () => {
    cy.fixture("users.json").then((users: FixtureUser[]) => {
      const user = users[0]!;

      cy.request({
        method: "POST",
        url: "/api/session",
        body: { email: user.email, password: "incorrecta" },
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(401);
        expect(response.body.error).to.eq("Correo o contraseña incorrectos.");
      });

      cy.request("POST", "/api/session", {
        email: user.email,
        password: user.password,
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.user).to.deep.include({ email: user.email, name: user.name });
        expect(response.body.user).not.to.have.property("password");
      });

      cy.request("/api/session").its("body.user.email").should("eq", user.email);
      cy.request({ method: "DELETE", url: "/api/session" }).its("status").should("eq", 204);
      cy.request("/api/session").its("body.user").should("eq", null);
    });
  });

  it("valida y completa el ciclo CRUD de una tarea", () => {
    cy.login();

    cy.request({
      method: "POST",
      url: "/api/tasks",
      body: { title: "x" },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(422);
      expect(response.body.fieldErrors).to.have.property("title");
    });

    cy.request("POST", "/api/tasks", {
      title: "Tarea de contrato API",
      description: "Creada con cy.request",
      priority: "alta",
      dueDate: null,
    }).then((response) => {
      expect(response.status).to.eq(201);
      const task = response.body.task;
      expect(task).to.include({
        title: "Tarea de contrato API",
        status: "pendiente",
        priority: "alta",
      });
      expect(task.id).to.match(/^t-\d+$/);

      cy.request(`/api/tasks/${task.id}`)
        .its("body.task.title")
        .should("eq", "Tarea de contrato API");

      cy.request("PATCH", `/api/tasks/${task.id}`, { status: "completada" }).then(
        (patchResponse) => {
          expect(patchResponse.status).to.eq(200);
          expect(patchResponse.body.task.status).to.eq("completada");
        },
      );

      cy.request({ method: "DELETE", url: `/api/tasks/${task.id}` })
        .its("status")
        .should("eq", 204);
      cy.request({ url: `/api/tasks/${task.id}`, failOnStatusCode: false })
        .its("status")
        .should("eq", 404);
    });
  });

  it("reinicia los datos de demo con el endpoint de test", () => {
    cy.login();
    cy.createTask({ title: "Temporal" });

    cy.request("/api/tasks").then((response) => {
      expect(response.body.tasks).to.have.length(10);
      expect(response.body.stats.total).to.eq(10);
    });

    cy.request("POST", "/api/test/reset").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.deep.eq({ ok: true, tasks: 9 });
    });

    cy.request("/api/tasks").then((response) => {
      expect(response.body.tasks).to.have.length(9);
    });
  });
});
