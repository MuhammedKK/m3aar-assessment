import type { Task } from "@/types";

// Module-level store seeded with enough tasks per column to demonstrate infinite scroll.
// Backlog and In Progress each have 8 tasks (2 pages of 5), others have 3.
let tasks: Task[] = [
  // Backlog — 8 tasks (page 1: 1-5, page 2: 6-8)
  { id: 1,  title: "API integration",        description: "Connect frontend to REST API endpoints",            column: "backlog" },
  { id: 2,  title: "Unit tests",             description: "Write tests for utility functions and hooks",       column: "backlog" },
  { id: 3,  title: "Performance audit",      description: "Lighthouse scores and bundle analysis",             column: "backlog" },
  { id: 4,  title: "Notification system",    description: "Toast notifications and in-app alerts",             column: "backlog" },
  { id: 5,  title: "User settings page",     description: "Profile editing, preferences, and account management", column: "backlog" },
  { id: 6,  title: "Onboarding flow",        description: "Step-by-step wizard for new users",                 column: "backlog" },
  { id: 7,  title: "Email templates",        description: "Transactional email designs and copy",              column: "backlog" },
  { id: 8,  title: "Analytics dashboard",    description: "Charts for user engagement and retention metrics",  column: "backlog" },

  // In Progress — 7 tasks (page 1: 9-13, page 2: 14-15)
  { id: 9,  title: "Authentication flow",    description: "Implement login, signup, and password reset screens", column: "in_progress" },
  { id: 10, title: "File upload component",  description: "Drag and drop file upload with preview",            column: "in_progress" },
  { id: 11, title: "Search functionality",   description: "Full-text search with filters and sorting",         column: "in_progress" },
  { id: 12, title: "Role-based access",      description: "Admin, editor, and viewer permission levels",       column: "in_progress" },
  { id: 13, title: "Infinite scroll",        description: "Paginated list with IntersectionObserver",          column: "in_progress" },
  { id: 14, title: "CSV export",             description: "Export filtered data as a downloadable CSV",        column: "in_progress" },
  { id: 15, title: "WebSocket integration",  description: "Real-time updates via socket connection",           column: "in_progress" },

  // Review — 3 tasks
  { id: 16, title: "Dark mode support",      description: "Add theme toggle and CSS variable switching",       column: "review" },
  { id: 17, title: "Dashboard layout",       description: "Build responsive sidebar and main content area",    column: "review" },
  { id: 18, title: "A11y audit",             description: "Screen-reader support and WCAG 2.1 compliance",     column: "review" },

  // Done — 3 tasks
  { id: 19, title: "Design system tokens",   description: "Set up color palette, typography, and spacing scales", column: "done" },
  { id: 20, title: "Project scaffolding",    description: "Next.js app with ESLint, Prettier, and path aliases", column: "done" },
  { id: 21, title: "CI pipeline",            description: "GitHub Actions workflow for lint and build checks",  column: "done" },
];

let nextId = 22;

export function getAllTasks(): Task[] {
  return tasks;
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
  const before = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);
  return tasks.length < before;
}
