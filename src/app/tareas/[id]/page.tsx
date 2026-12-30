import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TaskDetail } from "@/components/task-detail";
import { requireUser } from "@/lib/auth";
import { getTaskById } from "@/lib/store";

export const metadata: Metadata = {
  title: "Detalle de tarea",
};

export const dynamic = "force-dynamic";

interface TaskDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const { id } = await params;
  await requireUser(`/tareas/${id}`);
  const task = getTaskById(id);
  if (!task) notFound();

  return <TaskDetail initialTask={task} now={new Date()} />;
}
