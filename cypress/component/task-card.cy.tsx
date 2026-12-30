import { TaskCard } from "../../src/components/task-card";
import type { Task, TaskStatus } from "../../src/lib/types";

const NOW = new Date(2026, 5, 15, 10, 0, 0);

const baseTask: Task = {
  id: "t-1",
  title: "Preparar la demo",
  description: "Revisar la guía de Cypress",
  status: "pendiente",
  priority: "alta",
  dueDate: "2026-06-13",
  createdAt: "2026-06-01T09:00:00.000Z",
  updatedAt: "2026-06-01T09:00:00.000Z",
  createdBy: "u-ana",
};

describe("TaskCard (componente)", () => {
  it("muestra badges, vencimiento y avisa al pulsar la acción", () => {
    const onAdvance = cy.stub().as("onAdvance");

    cy.mount(
      <TaskCard
        task={baseTask}
        now={NOW}
        onAdvance={onAdvance as (task: Task, nextStatus: TaskStatus) => void}
      />,
    );

    cy.contains("h3", "Preparar la demo").should("be.visible");
    cy.contains("Pendiente").should("be.visible");
    cy.contains("Prioridad alta").should("be.visible");
    cy.contains("Vencida hace 2 días").should("be.visible");
    cy.contains("a", "Preparar la demo").should("have.attr", "href", "/tareas/t-1");

    cy.contains("button", "Empezar").click();
    cy.get("@onAdvance").should("have.been.calledOnceWith", baseTask, "en-curso");
  });

  it("en modo compacto marca la tarjeta y oculta la descripción con CSS", () => {
    cy.mount(<TaskCard task={{ ...baseTask, dueDate: null }} now={NOW} compact />);

    cy.get("article").should("have.attr", "data-compact", "true");
    cy.contains("Sin fecha").should("be.visible");
    cy.contains("Revisar la guía de Cypress").should("not.be.visible");
  });

  it("no marca como vencida una tarea completada", () => {
    cy.mount(
      <TaskCard task={{ ...baseTask, status: "completada", title: "Tarea entregada" }} now={NOW} />,
    );

    cy.contains("Completada").should("be.visible");
    cy.contains("Vencida").should("not.exist");
    cy.get('[data-overdue="true"]').should("not.exist");
  });
});
