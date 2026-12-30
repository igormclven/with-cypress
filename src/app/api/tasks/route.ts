import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { createTask, listTasks } from "@/lib/store";
import { taskFiltersFromQuery, validateTaskInput } from "@/lib/tasks";

export const dynamic = "force-dynamic";

const INVALID_BODY = { error: "El cuerpo de la petición no es válido." };

async function readObjectBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  return NextResponse.json(listTasks(taskFiltersFromQuery(searchParams)));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  const body = await readObjectBody(request);
  if (!body) {
    return NextResponse.json(INVALID_BODY, { status: 400 });
  }
  const result = validateTaskInput(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Revisa los campos del formulario.", fieldErrors: result.fieldErrors },
      { status: 422 },
    );
  }
  const task = createTask(result.value, user.id);
  return NextResponse.json({ task }, { status: 201 });
}
