# Kanban Board

**Live Demo:** https://kanban-board-five-inky.vercel.app

A Kanban-style ToDo list application built with Next.js, React Query, Zustand, and Material UI.

## Features

- **4 Kanban columns**: Backlog → In Progress → Review → Done
- **Create, edit, delete** tasks via a modal dialog
- **Drag-and-drop** tasks between columns (optimistic UI updates)
- **Infinite scroll** per column (5 tasks per page via IntersectionObserver)
- **Search bar** — filters all columns by title or description (debounced)
- **React Query** — server-state caching, background refetching, and invalidation
- **Zustand** — lightweight client state (search query, dialog open/close)
- **Material UI** — consistent design system matching the provided mockup

## Tech Stack

| Layer        | Technology                  |
| ------------ | --------------------------- |
| Framework    | Next.js 15 (App Router)     |
| State        | Zustand 5                   |
| Data         | TanStack React Query 5      |
| UI           | Material UI 7               |
| Drag & Drop  | @hello-pangea/dnd           |
| Mock API     | json-server (port 4000)     |
| HTTP Client  | Axios                       |

## Project Structure

```
kanban-board/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Main page (header + board)
│   └── providers.tsx       # React Query + MUI theme providers
├── components/
│   ├── KanbanBoard.tsx     # DragDropContext + column layout
│   ├── KanbanColumn.tsx    # Single column with infinite scroll
│   ├── TaskCard.tsx        # Draggable task card
│   └── TaskDialog.tsx      # Create / edit task modal
├── hooks/
│   ├── useTasks.ts         # React Query hooks (CRUD + infinite query)
│   └── useDebounce.ts      # Debounce hook for search
├── services/
│   └── api.ts              # Axios API calls to json-server
├── store/
│   └── useKanbanStore.ts   # Zustand store (search, dialog state)
├── types/
│   └── index.ts            # TypeScript interfaces
└── db.json                 # json-server database (10 seed tasks)
```

## Setup & Running

### Prerequisites

- Node.js 18+
- npm

### Install dependencies

```bash
npm install
```

### Run both Next.js and json-server together

```bash
npm run dev
```

This starts:
- **Next.js** at `http://localhost:3000`
- **json-server** (mock API) at `http://localhost:4000`

### Run separately (two terminals)

```bash
# Terminal 1 — Next.js
npm run dev:next

# Terminal 2 — json-server
npm run dev:api
```

### Production build

```bash
npm run build
npm start
```

## API Endpoints (json-server)

| Method | Endpoint          | Description               |
| ------ | ----------------- | ------------------------- |
| GET    | `/tasks`          | List tasks (with filters) |
| POST   | `/tasks`          | Create task               |
| PATCH  | `/tasks/:id`      | Update task               |
| DELETE | `/tasks/:id`      | Delete task               |

Query parameters used:
- `column=backlog` — filter by column
- `_page=1&_per_page=5` — pagination
- `q=search` — full-text search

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
