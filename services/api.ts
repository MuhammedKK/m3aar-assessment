/**
 * API service layer — all HTTP calls go through here.
 * In development: Next.js API routes at /api/tasks (no json-server needed).
 * In production: same Next.js API routes on Vercel.
 */
import axios from "axios";
import type { Task, CreateTaskPayload, UpdateTaskPayload } from "@/types";

// Use relative URL so it works both locally and on Vercel
const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Fetch a single page of tasks for a given column.
// json-server v1 uses _page / _per_page query params.
export async function fetchTasksByColumn(
  column: string,
  page: number,
  limit: number,
  search: string
): Promise<{ data: Task[]; total: number }> {
  const params: Record<string, string | number> = {
    column,
    _page: page,
    _per_page: limit,
  };

  // json-server v1 full-text search via `q`
  if (search.trim()) {
    params.q = search.trim();
  }

  const response = await api.get<{
    data: Task[];
    items: number;
    pages: number;
    first: number | null;
    last: number | null;
    prev: number | null;
    next: number | null;
  }>("/tasks", { params });

  return {
    data: response.data.data ?? [],
    total: response.data.items ?? 0,
  };
}

// Create a new task
export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const response = await api.post<Task>("/tasks", payload);
  return response.data;
}

// Update an existing task (PATCH for partial updates)
export async function updateTask(payload: UpdateTaskPayload): Promise<Task> {
  const { id, ...rest } = payload;
  const response = await api.patch<Task>(`/tasks/${id}`, rest);
  return response.data;
}

// Delete a task by id
export async function deleteTask(id: number): Promise<void> {
  await api.delete(`/tasks/${id}`);
}
