/**
 * GET  /api/tasks  — list tasks with column filter, full-text search, pagination
 * POST /api/tasks  — create a new task
 */
import { NextRequest, NextResponse } from "next/server";
import { getAllTasks, addTask } from "@/lib/store";
import type { Column } from "@/types";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const column = searchParams.get("column");
  const page = parseInt(searchParams.get("_page") ?? "1", 10);
  const perPage = parseInt(searchParams.get("_per_page") ?? "5", 10);
  const q = (searchParams.get("q") ?? "").toLowerCase().trim();

  let results = getAllTasks();

  // Filter by column
  if (column) {
    results = results.filter((t) => t.column === column);
  }

  // Full-text search on title and description
  if (q) {
    results = results.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }

  const total = results.length;
  const totalPages = Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  const data = results.slice(start, start + perPage);

  // Mimic json-server v1 response envelope
  return NextResponse.json({
    data,
    items: total,
    pages: totalPages,
    first: 1,
    last: totalPages || 1,
    prev: page > 1 ? page - 1 : null,
    next: page < totalPages ? page + 1 : null,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, description, column } = body;

  if (!title || !description || !column) {
    return NextResponse.json(
      { error: "title, description, and column are required" },
      { status: 400 }
    );
  }

  const task = addTask({ title, description, column: column as Column });
  return NextResponse.json(task, { status: 201 });
}
