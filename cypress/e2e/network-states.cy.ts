describe("Estados de red con cy.intercept", () => {
  beforeEach(() => {
    cy.resetDemo();
    cy.login();
  });

  it("muestra el estado de carga mientras el servidor tarda en responder", () => {
    cy.intercept("GET", "/api/tasks*", (request) => {
      request.reply({ fixture: "tasks.json", delay: 700 });
    }).as("tasks");

    cy.visit("/tareas");
    cy.contains("output", "Cargando tareas…").should("be.visible");
    cy.wait("@tasks");
    cy.contains("output", "5 tareas visibles").should("be.visible");
    cy.contains("article", "Tarea vencida del fixture").should("be.visible");
  });

  it("muestra el error, permite reintentar y carga el fixture al recuperarse", () => {
    let attempts = 0;
    cy.intercept("GET", "/api/tasks*", (request) => {
      attempts += 1;
      if (attempts === 1) {
        request.reply({ statusCode: 500, body: { error: "Fallo simulado del servidor." } });
      } else {
        request.reply({ fixture: "tasks.json" });
      }
    }).as("tasks");

    cy.visit("/tareas");
    cy.contains('[role="alert"]', "Fallo simulado del servidor.").should("be.visible");
    cy.contains("article", "Tarea para hoy").should("not.exist");

    cy.contains("button", "Reintentar").click();
    cy.contains("output", "5 tareas visibles").should("be.visible");
    cy.contains("article", "Tarea para hoy").should("be.visible");
  });

  it("conserva el formulario y reintenta cuando falla la creación", () => {
    let attempts = 0;
    cy.intercept("POST", "/api/tasks", (request) => {
      attempts += 1;
      if (attempts === 1) {
        request.reply({
          statusCode: 500,
          body: { error: "No se pudo guardar la tarea en el servidor." },
        });
      } else {
        request.continue();
      }
    });

    cy.visit("/tareas/nueva");
    cy.get('input[name="title"]').type("Tarea resiliente");
    cy.get('textarea[name="description"]').type("No debe perderse al fallar.");
    cy.contains("button", "Crear tarea").click();

    cy.contains('[role="alert"]', "No se pudo guardar la tarea en el servidor.").should(
      "be.visible",
    );
    cy.get('input[name="title"]').should("have.value", "Tarea resiliente");
    cy.location("pathname").should("eq", "/tareas/nueva");

    cy.contains("button", "Crear tarea").click();
    cy.location("pathname").should("eq", "/tareas");
    cy.contains("article", "Tarea resiliente").should("be.visible");
  });

  it("muestra los errores de validación devueltos por el servidor", () => {
    cy.intercept("POST", "/api/tasks", {
      statusCode: 422,
      body: {
        error: "Revisa los campos del formulario.",
        fieldErrors: { title: "El título ya existe en el tablero." },
      },
    });

    cy.visit("/tareas/nueva");
    cy.get('input[name="title"]').type("Tarea duplicada");
    cy.contains("button", "Crear tarea").click();

    cy.contains('[role="alert"]', "El título ya existe en el tablero.").should("be.visible");
    cy.contains("p", "Revisa los campos del formulario.").should("be.visible");
    cy.location("pathname").should("eq", "/tareas/nueva");
  });
});
