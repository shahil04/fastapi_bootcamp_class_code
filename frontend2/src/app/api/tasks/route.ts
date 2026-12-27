import { NextResponse } from "next/server";

import { proxyTodoApi } from "@/lib/todo-api";

export async function GET() {
  return proxyTodoApi("/tasks", "GET");
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    return proxyTodoApi("/tasks", "POST", body);
  } catch {
    return NextResponse.json(
      { detail: "Request body must be valid JSON." },
      { status: 400 },
    );
  }
}
