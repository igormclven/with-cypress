import { TaskForm } from "../../src/components/task-form";
import type { Task, TaskInput, TaskSubmitResult } from "../../src/lib/types";

type SubmitHandler = (values: TaskInput) => Promise<TaskSubmitResult>;

const editTask: Task = {
  id: "t-1",
  title: "Editar la demo",
  description: "Detalle existente",
  status: "en-curso",
  priority: "media",
  dueDate: "2026-06-20",
  createdAt: "2026-06-01T09:00:00.000Z",
  updatedAt: "2026-06-01T09:00:00.000Z",
  createdBy: "u-ana",
};

describe("TaskForm (componente)", () => {
  it("valida en cliente sin llamar a onSubmit", () => {
    const onSubmit = cy.stub().resolves({ ok: true });

    cy.mount(
      <TaskForm
        mode="create"
        submitLabel="Crear tarea"
        cancelHref="/tareas"
        onSubmit={onSubmit as unknown as SubmitHandler}
      />,
    );

    cy.contains("button", "Crear tarea").click();
    cy.contains("p", "El título es obligatorio.").should("be.visible");
    cy.wrap(onSubmit).should("not.have.been.called");
  });

  it("envía valores normalizados y muestra errores del servidor", () => {
    const onSubmit = cy.stub().resolves({
      ok: false,
      error: "Servidor ocupado.",
      fieldErrors: { description: "Descripción rechazada por el servidor." },
    });

    cy.mount(
      <TaskForm
        mode="create"
        defaultPriority="alta"
        submitLabel="Crear tarea"
        cancelHref="/tareas"
        onSubmit={onSubmit as unknown as SubmitHandler}
      />,
    );

    cy.get('select[name="priority"]').should("have.value", "alta");
    cy.get('input[name="title"]').type("  Preparar demo  ");
    cy.get('textarea[name="description"]').type("Texto de prueba");
    cy.contains("button", "Crear tarea").click();

    cy.contains('[role="alert"]', "Servidor ocupado.").should("be.visible");
    cy.contains('[role="alert"]', "Descripción rechazada por el servidor.").should("be.visible");
    cy.wrap(onSubmit).should("have.been.calledOnce");
    cy.wrap(onSubmit).its("firstCall.args.0").should("deep.equal", {
      title: "Preparar demo",
      description: "Texto de prueba",
      priority: "alta",
      status: "pendiente",
      dueDate: null,
    });
  });

  it("en modo edición precarga la tarea y envía los cambios", () => {
    const onSubmit = cy.stub().resolves({ ok: true });
    const onSuccess = cy.stub();

    cy.mount(
      <TaskForm
        mode="edit"
        initialTask={editTask}
        submitLabel="Guardar cambios"
        cancelHref="/tareas"
        onSubmit={onSubmit as unknown as SubmitHandler}
        onSuccess={onSuccess as (values: TaskInput) => void}
      />,
    );

    cy.get('input[name="title"]').should("have.value", "Editar la demo");
    cy.get('select[name="status"]').should("have.value", "en-curso");
    cy.get('input[name="dueDate"]').should("have.value", "2026-06-20");

    cy.get('input[name="title"]').clear().type("Editada");
    cy.get('select[name="status"]').select("completada");
    cy.contains("button", "Guardar cambios").click();

    cy.wrap(onSubmit).should("have.been.calledOnce");
    cy.wrap(onSubmit)
      .its("firstCall.args.0")
      .should("deep.include", { title: "Editada", status: "completada" });
    cy.wrap(onSuccess).should("have.been.calledOnce");
  });
});
