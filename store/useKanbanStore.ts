/**
 * Zustand store for global UI state:
 * - search query (shared across all columns)
 * - dialog open/close state and the task being edited
 */
import { create } from "zustand";
import type { Task, Column } from "@/types";

interface KanbanState {
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Task dialog
  dialogOpen: boolean;
  editingTask: Task | null;
  defaultColumn: Column | null;
  openCreateDialog: (column: Column) => void;
  openEditDialog: (task: Task) => void;
  closeDialog: () => void;
}

export const useKanbanStore = create<KanbanState>((set) => ({
  // Search state
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Dialog state
  dialogOpen: false,
  editingTask: null,
  defaultColumn: null,

  openCreateDialog: (column) =>
    set({ dialogOpen: true, editingTask: null, defaultColumn: column }),

  openEditDialog: (task) =>
    set({ dialogOpen: true, editingTask: task, defaultColumn: null }),

  closeDialog: () =>
    set({ dialogOpen: false, editingTask: null, defaultColumn: null }),
}));
