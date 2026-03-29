import { create } from "zustand";
import type { Task, Column } from "@/types";

interface KanbanState {
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  dialogOpen: boolean;
  editingTask: Task | null;
  defaultColumn: Column | null;
  openCreateDialog: (column: Column) => void;
  openEditDialog: (task: Task) => void;
  closeDialog: () => void;

  // Task pending deletion — shown in the confirm modal
  deleteTargetTask: Task | null;
  openDeleteConfirm: (task: Task) => void;
  closeDeleteConfirm: () => void;
}

export const useKanbanStore = create<KanbanState>((set) => ({
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  dialogOpen: false,
  editingTask: null,
  defaultColumn: null,
  openCreateDialog: (column) =>
    set({ dialogOpen: true, editingTask: null, defaultColumn: column }),
  openEditDialog: (task) =>
    set({ dialogOpen: true, editingTask: task, defaultColumn: null }),
  closeDialog: () =>
    set({ dialogOpen: false, editingTask: null, defaultColumn: null }),

  deleteTargetTask: null,
  openDeleteConfirm: (task) => set({ deleteTargetTask: task }),
  closeDeleteConfirm: () => set({ deleteTargetTask: null }),
}));
