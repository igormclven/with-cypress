import { useState } from "react";

import { TaskToolbar } from "../../src/components/task-toolbar";
import { DEFAULT_FILTERS } from "../../src/lib/tasks";
import type { TaskFilters } from "../../src/lib/types";

function StatefulToolbar() {
  const [filters, setFilters] = useState<TaskFilters>({ ...DEFAULT_FILTERS });

  return (
    <TaskToolbar
      filters={filters}
      onChange={(patch) => setFilters((current) => ({ ...current, ...patch }))}
      onClear={() => setFilters({ ...DEFAULT_FILTERS })}
    />
  );
}

describe("TaskToolbar (componente)", () => {
  it("actualiza búsqueda, filtros y orden, y los limpia", () => {
    cy.mount(<StatefulToolbar />);

    cy.get("#task-search").type("cypress");
    cy.get("#task-search").should("have.value", "cypress");
    cy.get("#filter-status").select("pendiente");
    cy.get("#filter-priority").select("alta");
    cy.get("#filter-sort").select("recent");

    cy.get("#filter-status").should("have.value", "pendiente");
    cy.get("#filter-priority").should("have.value", "alta");
    cy.get("#filter-sort").should("have.value", "recent");

    cy.contains("button", "Limpiar filtros").click();

    cy.get("#task-search").should("have.value", "");
    cy.get("#filter-status").should("have.value", "todas");
    cy.get("#filter-priority").should("have.value", "todas");
    cy.get("#filter-sort").should("have.value", "due-asc");
    cy.contains("button", "Limpiar filtros").should("not.exist");
  });

  it("emite cambios y limpieza hacia el padre", () => {
    const onChange = cy.stub().as("onChange");
    const onClear = cy.stub().as("onClear");

    cy.mount(
      <TaskToolbar
        filters={{ ...DEFAULT_FILTERS, q: "demo", status: "pendiente" }}
        onChange={onChange}
        onClear={onClear}
      />,
    );

    cy.get("#filter-priority").select("baja");
    cy.get("@onChange").should("have.been.calledWith", { priority: "baja" });

    cy.contains("button", "Limpiar filtros").click();
    cy.get("@onClear").should("have.been.calledOnce");
  });
});
