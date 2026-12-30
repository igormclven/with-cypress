import type { Metadata } from "next";

import { TaskBoard } from "@/components/task-board";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Tareas",
};

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  await requireUser("/tareas");
  return <TaskBoard now={new Date()} />;
}
