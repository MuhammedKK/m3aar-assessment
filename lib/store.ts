/**
 * In-memory task store — acts as the data layer for Next.js API routes.
 * Seeded with initial tasks so the app has data on first load.
 *
 * Note: In a production app this would be replaced by a persistent
 * database (e.g. PostgreSQL, Supabase). For this assessment the
 * in-memory store is sufficient to demonstrate all features.
 */
import type { Task } from "@/types";

// Module-level store — persists across requests within the same
// serverless function instance (warm Lambda / long-running dev server).
let tasks: Task[] = [
  { id: 1, title: "API integration", description: "Connect frontend to REST API endpoints", column: "backlog" },
  { id: 2, title: "Unit tests", description: "Write tests for utility functions and hooks", column: "backlog" },
  { id: 3, title: "Performance audit", description: "Lighthouse scores and bundle analysis", column: "backlog" },
  { id: 4, title: "Notification system", description: "Toast notifications and in-app alerts", column: "backlog" },
  { id: 5, title: "User settings page", description: "Profile editing, preferences, and account management", column: "backlog" },
  { id: 6, title: "Authentication flow", description: "Implement login, signup, and password reset screens", column: "in_progress" },
  { id: 7, title: "File upload component", description: "Drag and drop file upload with preview", column: "in_progress" },
  { id: 8, title: "Dark mode support", description: "Add theme toggle and CSS variable switching", column: "review" },
  { id: 9, title: "Dashboard layout", description: "Build responsive sidebar and main content area", column: "review" },
  { id: 10, title: "Design system tokens", description: "Set up color palette, typography, and spacing scales", column: "done" },
];

let nextId = 11;

export function getAllTasks(): Task[] {
  return tasks;
}

export function getTaskById(id: number): Task | undefined {
  return tasks.find((t) => t.id === id);
}

export function addTask(data: Omit<Task, "id">): Task {
  const task: Task = { id: nextId++, ...data };
  tasks.push(task);
  return task;
}

export function patchTask(id: number, data: Partial<Omit<Task, "id">>): Task | null {
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...data };
  return tasks[idx];
}

export function removeTask(id: number): boolean {
  const len = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);
  return tasks.length < len;
}
