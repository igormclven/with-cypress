import { NextResponse } from "next/server";

import { resetDemoData } from "@/lib/store";

export async function POST() {
  const result = resetDemoData();
  return NextResponse.json({ ok: true, tasks: result.tasks });
}
