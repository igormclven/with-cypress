import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { deleteTask, getTaskById, updateTask } from "@/lib/store";
import { validateTaskPatch } from "@/lib/tasks";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function readObjectBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  const { id } = await params;
  const task = getTaskById(id);
  if (!task) {
    return NextResponse.json({ error: "Tarea no encontrada." }, { status: 404 });
  }
  return NextResponse.json({ task });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  const { id } = await params;
  const existing = getTaskById(id);
  if (!existing) {
    return NextResponse.json({ error: "Tarea no encontrada." }, { status: 404 });
  }
  const body = await readObjectBody(request);
  if (!body) {
    return NextResponse.json({ error: "El cuerpo de la petición no es válido." }, { status: 400 });
  }
  const result = validateTaskPatch(existing, body);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Revisa los campos del formulario.", fieldErrors: result.fieldErrors },
      { status: 422 },
    );
  }
  const task = updateTask(id, result.value);
  if (!task) {
    return NextResponse.json({ error: "Tarea no encontrada." }, { status: 404 });
  }
  return NextResponse.json({ task });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  const { id } = await params;
  const removed = deleteTask(id);
  if (!removed) {
    return NextResponse.json({ error: "Tarea no encontrada." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
