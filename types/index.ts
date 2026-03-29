// Task column types
export type Column = "backlog" | "in_progress" | "review" | "done";

// Core task interface matching the API schema
export interface Task {
  id: number;
  title: string;
  description: string;
  column: Column;
}

// Payload for creating a new task (no id yet)
export interface CreateTaskPayload {
  title: string;
  description: string;
  column: Column;
}

// Payload for updating an existing task
export interface UpdateTaskPayload {
  id: number;
  title?: string;
  description?: string;
  column?: Column;
}

// Column metadata used for display
export interface ColumnConfig {
  id: Column;
  label: string;
  color: string;
}

// Paginated response from json-server
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
