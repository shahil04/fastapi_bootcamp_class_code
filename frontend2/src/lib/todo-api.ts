import { NextResponse } from "next/server";

const apiBaseUrl = (
  process.env.TODO_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

type ApiMethod = "GET" | "POST" | "PUT" | "DELETE";

export async function proxyTodoApi(
  path: string,
  method: ApiMethod,
  body?: unknown,
) {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const responseBody = await response.text();

    return new Response(responseBody || null, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Unknown network error.";
    return NextResponse.json(
      { detail: `Could not reach the FastAPI backend: ${detail}` },
      { status: 502 },
    );
  }
}
