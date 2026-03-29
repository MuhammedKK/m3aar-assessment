"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  fetchTasksByColumn,
  createTask,
  updateTask,
  deleteTask,
} from "@/services/api";
import type { Column, Task, CreateTaskPayload, UpdateTaskPayload } from "@/types";

const TASKS_PER_PAGE = 5;

type PageData = { data: Task[]; total: number };
type CacheData = InfiniteData<PageData>;

export const taskKeys = {
  all: ["tasks"] as const,
  byColumn: (column: Column, search: string) =>
    ["tasks", column, search] as const,
};

// ─── Infinite Query ────────────────────────────────────────────────────────────
export function useColumnTasks(column: Column, search: string) {
  return useInfiniteQuery({
    queryKey: taskKeys.byColumn(column, search),
    queryFn: ({ pageParam = 1 }) =>
      fetchTasksByColumn(column, pageParam as number, TASKS_PER_PAGE, search),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const fetched = allPages.reduce((acc, p) => acc + p.data.length, 0);
      return fetched < lastPage.total ? allPages.length + 1 : undefined;
    },
    placeholderData: (prev) => prev,
    staleTime: 1000 * 60 * 5, // 5 min — don't auto-refetch and overwrite local state
  });
}

// ─── Cache helpers ─────────────────────────────────────────────────────────────

/** Update every cached query that matches a column predicate */
function setColumnCache(
  queryClient: ReturnType<typeof useQueryClient>,
  columnPredicate: (col: Column) => boolean,
  updater: (old: CacheData) => CacheData
) {
  queryClient.setQueriesData<CacheData>(
    {
      predicate: (q) =>
        Array.isArray(q.queryKey) &&
        q.queryKey[0] === "tasks" &&
        columnPredicate(q.queryKey[1] as Column),
    },
    (old) => (old ? updater(old) : old)
  );
}

/** Add a task to the first page of a column cache */
function cacheAddTask(
  queryClient: ReturnType<typeof useQueryClient>,
  task: Task
) {
  setColumnCache(
    queryClient,
    (col) => col === task.column,
    (old) => ({
      ...old,
      pages: old.pages.map((page, i) =>
        i === 0
          ? { data: [task, ...page.data], total: page.total + 1 }
          : page
      ),
    })
  );
}

/** Remove a task from all column caches */
function cacheRemoveTask(
  queryClient: ReturnType<typeof useQueryClient>,
  id: number
) {
  setColumnCache(
    queryClient,
    () => true,
    (old) => ({
      ...old,
      pages: old.pages.map((page) => ({
        data: page.data.filter((t) => t.id !== id),
        total: page.data.some((t) => t.id === id)
          ? Math.max(0, page.total - 1)
          : page.total,
      })),
    })
  );
}

/** Update a task in-place within its current column cache */
function cacheUpdateTask(
  queryClient: ReturnType<typeof useQueryClient>,
  updated: Task
) {
  setColumnCache(
    queryClient,
    () => true,
    (old) => ({
      ...old,
      pages: old.pages.map((page) => ({
        ...page,
        data: page.data.map((t) => (t.id === updated.id ? updated : t)),
      })),
    })
  );
}

/** Move a task from source column to target column in cache */
function cacheMoveTask(
  queryClient: ReturnType<typeof useQueryClient>,
  task: Task,
  targetColumn: Column
) {
  const updatedTask: Task = { ...task, column: targetColumn };

  // Remove from source
  cacheRemoveTask(queryClient, task.id);

  // Add to target first page
  setColumnCache(
    queryClient,
    (col) => col === targetColumn,
    (old) => ({
      ...old,
      pages: old.pages.map((page, i) =>
        i === 0
          ? { data: [updatedTask, ...page.data], total: page.total + 1 }
          : page
      ),
    })
  );
}

/** Snapshot all task caches (for rollback) */
function snapshotAll(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.getQueriesData<CacheData>({ queryKey: taskKeys.all });
}

/** Restore a snapshot */
function restoreSnapshot(
  queryClient: ReturnType<typeof useQueryClient>,
  snapshot: ReturnType<typeof snapshotAll>
) {
  snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
}

// ─── Create Task ───────────────────────────────────────────────────────────────
export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: (newTask) => {
      // Server gave us the task with its real ID — add it directly to the cache
      cacheAddTask(queryClient, newTask);
    },
  });
}

// ─── Update Task (edit dialog) ─────────────────────────────────────────────────
export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshot = snapshotAll(queryClient);

      // Find current task in cache to build the updated version
      let current: Task | undefined;
      snapshot.forEach(([, d]) => {
        const data = d as CacheData | undefined;
        data?.pages.forEach((p) => {
          const found = p.data.find((t) => t.id === payload.id);
          if (found) current = found;
        });
      });

      if (current) {
        const updated: Task = { ...current, ...payload };
        if (updated.column !== current.column) {
          // Column changed — treat like a move
          cacheMoveTask(queryClient, current, updated.column);
        } else {
          cacheUpdateTask(queryClient, updated);
        }
      }

      return { snapshot };
    },
    onError: (_e, _v, ctx) => restoreSnapshot(queryClient, ctx!.snapshot),
  });
}

// ─── Delete Task ───────────────────────────────────────────────────────────────
export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshot = snapshotAll(queryClient);
      cacheRemoveTask(queryClient, id);
      return { snapshot };
    },
    onError: (_e, _v, ctx) => restoreSnapshot(queryClient, ctx!.snapshot),
  });
}

// ─── Move Task (drag & drop) ───────────────────────────────────────────────────
export function useMoveTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),
    onMutate: async ({ id, column: targetColumn }) => {
      if (!targetColumn) return;

      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshot = snapshotAll(queryClient);

      // Find the dragged task in the cache
      let draggedTask: Task | undefined;
      snapshot.forEach(([, d]) => {
        const data = d as CacheData | undefined;
        data?.pages.forEach((p) => {
          const found = p.data.find((t) => t.id === id);
          if (found) draggedTask = found;
        });
      });

      if (draggedTask && draggedTask.column !== targetColumn) {
        cacheMoveTask(queryClient, draggedTask, targetColumn);
      }

      return { snapshot };
    },
    // On error: revert optimistic change
    onError: (_e, _v, ctx) => restoreSnapshot(queryClient, ctx!.snapshot),
    // IMPORTANT: No onSettled refetch — the in-memory server on Vercel is
    // stateless across Lambda invocations. Refetching would overwrite the
    // correct local state with stale seed data from a cold instance.
    // The React Query cache IS the source of truth within a session.
  });
}
