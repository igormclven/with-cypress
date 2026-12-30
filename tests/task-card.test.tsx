import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TaskCard } from "@/components/task-card";
import type { Task } from "@/lib/types";

const NOW = new Date(2026, 5, 15, 10, 0, 0);

const baseTask: Task = {
  id: "t-1",
  title: "Preparar la demo",
  description: "Revisar la guía de Cypress",
  status: "pendiente",
  priority: "alta",
  dueDate: "2026-06-13",
  createdAt: "2026-06-01T10:00:00.000Z",
  updatedAt: "2026-06-01T10:00:00.000Z",
  createdBy: "u-ana",
};

describe("TaskCard", () => {
  it("muestra la información de la tarea y avisa al avanzar de estado", async () => {
    const user = userEvent.setup();
    const onAdvance = vi.fn();
    render(<TaskCard task={baseTask} now={NOW} onAdvance={onAdvance} />);

    expect(screen.getByRole("link", { name: "Preparar la demo" })).toHaveAttribute(
      "href",
      "/tareas/t-1",
    );
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(screen.getByText("Prioridad alta")).toBeInTheDocument();
    expect(screen.getByText("Vencida hace 2 días")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Empezar «Preparar la demo»" }));
    expect(onAdvance).toHaveBeenCalledWith(baseTask, "en-curso");
  });

  it("no marca como vencida una tarea completada y ofrece reabrirla", () => {
    render(
      <TaskCard task={{ ...baseTask, status: "completada", dueDate: "2026-06-10" }} now={NOW} />,
    );

    expect(screen.getAllByText("Completada").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Vencida/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Preparar la demo" })).toBeInTheDocument();
  });

  it("marca el modo compacto y sin fecha muestra un texto claro", () => {
    const { container } = render(
      <TaskCard task={{ ...baseTask, dueDate: null }} now={NOW} compact />,
    );

    expect(screen.getByText("Sin fecha")).toBeInTheDocument();
    expect(container.querySelector("article")).toHaveAttribute("data-compact", "true");
  });
});
