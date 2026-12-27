import { NextResponse } from "next/server";

import { proxyTodoApi } from "@/lib/todo-api";

type RouteContext = {
  params: Promise<{ taskId: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const [{ taskId }, body] = await Promise.all([
      context.params,
      request.json(),
    ]);
    return proxyTodoApi(`/tasks/${encodeURIComponent(taskId)}`, "PUT", body);
  } catch {
    return NextResponse.json(
      { detail: "Request body must be valid JSON." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { taskId } = await context.params;
  return proxyTodoApi(`/tasks/${encodeURIComponent(taskId)}`, "DELETE");
}
