# Kanban Board

**Live Demo:** https://kanban-board-five-inky.vercel.app

A Kanban-style ToDo list application built with Next.js, React Query, Zustand, and Material UI.

---

## What's Built

### Required Features
- 4 Kanban columns — Backlog, In Progress, Review, Done
- Create, edit, and delete tasks via modal dialogs
- Drag-and-drop tasks between columns
- Infinite scroll per column (5 tasks per page, IntersectionObserver-based)
- Search bar filtering all columns by title or description (debounced)
- Material UI component library for layout and design
- React Query for server-state caching

### Extra Additions Beyond Requirements
- **Delete confirmation modal** — prevents accidental deletion, shows task title before confirming
- **Confetti celebration** — fires a two-burst confetti animation when a task is moved into Done (Jira-style)
- **Optimistic drag-and-drop** — task moves instantly in the UI before the API responds; rolls back on error
- **Optimistic delete** — task disappears immediately, rolls back if the request fails
- **Debounced search** — 400ms debounce prevents unnecessary API calls on every keystroke
- **Deployed to Vercel** — live URL with Next.js API routes replacing json-server, no external server needed
- **Duplicate-safe rendering** — deduplication guard prevents tasks appearing twice during optimistic + server sync

---

## Tech Stack

| Layer        | Technology                     |
| ------------ | ------------------------------ |
| Framework    | Next.js 15 (App Router)        |
| Global State | Zustand 5                      |
| Server State | TanStack React Query 5         |
| UI           | Material UI 7                  |
| Drag & Drop  | @hello-pangea/dnd              |
| Confetti     | canvas-confetti                |
| Mock API     | Next.js API Routes (in-memory) |
| HTTP Client  | Axios                          |

---

## Project Structure

```
kanban-board/
├── app/
│   ├── api/tasks/
│   │   ├── route.ts          # GET (list + filter + paginate), POST (create)
│   │   └── [id]/route.ts     # PATCH (update), DELETE (remove)
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main page — header + search + board
│   └── providers.tsx         # React Query + MUI theme providers
├── components/
│   ├── KanbanBoard.tsx       # DragDropContext, confetti, column layout
│   ├── KanbanColumn.tsx      # Column with infinite scroll + droppable
│   ├── TaskCard.tsx          # Draggable task card
│   ├── TaskDialog.tsx        # Create / edit modal
│   └── DeleteConfirmDialog.tsx # Delete confirmation modal
├── hooks/
│   ├── useTasks.ts           # All React Query hooks — infinite query, CRUD, drag move
│   └── useDebounce.ts        # Debounce hook for search input
├── lib/
│   └── store.ts              # In-memory task store (API data layer)
├── services/
│   └── api.ts                # Axios calls to /api/tasks
├── store/
│   └── useKanbanStore.ts     # Zustand — search query, task dialog, delete confirm
└── types/
    └── index.ts              # Task, Column, and payload TypeScript types
```

---

## Setup & Running

### Prerequisites
- Node.js 18+
- npm

### Install & run locally

```bash
npm install
npm run dev       # Next.js at http://localhost:3000
```

The API runs as Next.js API routes — no separate server needed.

### Production build

```bash
npm run build
npm start
```

---

## API Endpoints

| Method | Endpoint        | Description                          |
| ------ | --------------- | ------------------------------------ |
| GET    | `/api/tasks`    | List tasks — supports filter + pagination + search |
| POST   | `/api/tasks`    | Create a new task                    |
| PATCH  | `/api/tasks/:id`| Update task fields                   |
| DELETE | `/api/tasks/:id`| Delete a task                        |

Query parameters:
- `column=backlog` — filter by column
- `_page=1&_per_page=5` — pagination
- `q=search` — full-text search on title and description

---

## Task Schema

```json
{
  "id": 1,
  "title": "Task title",
  "description": "Task description",
  "column": "backlog"
}
```

`column` values: `backlog` | `in_progress` | `review` | `done`
