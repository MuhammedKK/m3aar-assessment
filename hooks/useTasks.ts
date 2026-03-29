/**
 * React Query hooks for all task CRUD operations and infinite scroll pagination.
 */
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

// ─── Query Keys ────────────────────────────────────────────────────────────────
export const taskKeys = {
  all: ["tasks"] as const,
  byColumn: (column: Column, search: string) =>
    ["tasks", column, search] as const,
};

// ─── Infinite Query ─────────────────────────────────────────────────────────────
export function useColumnTasks(column: Column, search: string) {
  return useInfiniteQuery({
    queryKey: taskKeys.byColumn(column, search),
    queryFn: ({ pageParam = 1 }) =>
      fetchTasksByColumn(column, pageParam as number, TASKS_PER_PAGE, search),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // Use the total from the last page to determine if there are more pages.
      // Compare how many items we have fetched vs. the total on the server.
      const fetched = allPages.reduce((acc, p) => acc + p.data.length, 0);
      return fetched < lastPage.total ? allPages.length + 1 : undefined;
    },
    // Keep previous pages while refetching so tasks never disappear during refresh
    placeholderData: (prev) => prev,
    staleTime: 0, // always revalidate when invalidated
  });
}

// Helper: invalidate all task queries (one call, no race conditions)
function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: taskKeys.all });
}

// ─── Create Task ─────────────────────────────────────────────────────────────
export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: () => {
      // Single invalidation — refreshes every column in one shot
      invalidateAll(queryClient);
    },
  });
}

// ─── Update Task ─────────────────────────────────────────────────────────────
export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),
    onSuccess: () => {
      invalidateAll(queryClient);
    },
  });
}

// ─── Delete Task ─────────────────────────────────────────────────────────────
export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onSuccess: () => {
      invalidateAll(queryClient);
    },
  });
}

// ─── Drag & Drop Column Move ───────────────────────────────────────────────────
export function useMoveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),

    onMutate: async ({ id, column: targetColumn }) => {
      if (!targetColumn) return;

      // Stop any in-flight refetches so they don't overwrite our optimistic data
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot everything for rollback on error
      const snapshot = queryClient.getQueriesData<InfiniteData<PageData>>({
        queryKey: taskKeys.all,
      });

      // ── Step 1: find the task and its current (source) column ──────────────
      let movedTask: Task | undefined;

      snapshot.forEach(([, data]) => {
        const d = data as InfiniteData<PageData> | undefined;
        if (!d || movedTask) return;
        d.pages.forEach((page) => {
          const found = page.data.find((t) => t.id === id);
          if (found) movedTask = found;
        });
      });

      if (!movedTask) return { snapshot };

      const updatedTask: Task = { ...movedTask, column: targetColumn };
      const sourceColumn = movedTask.column;

      // ── Step 2: remove task from every page of every SOURCE-column query ───
      queryClient.setQueriesData<InfiniteData<PageData>>(
        {
          predicate: (q) =>
            Array.isArray(q.queryKey) &&
            q.queryKey[0] === "tasks" &&
            q.queryKey[1] === sourceColumn,
        },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.filter((t) => t.id !== id),
              total: Math.max(0, page.total - 1),
            })),
          };
        }
      );

      // ── Step 3: prepend task to the first page of every TARGET-column query ─
      queryClient.setQueriesData<InfiniteData<PageData>>(
        {
          predicate: (q) =>
            Array.isArray(q.queryKey) &&
            q.queryKey[0] === "tasks" &&
            q.queryKey[1] === targetColumn,
        },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page, i) =>
              i === 0
                ? { ...page, data: [updatedTask, ...page.data], total: page.total + 1 }
                : page
            ),
          };
        }
      );

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      // Roll back every touched query to its pre-mutation snapshot
      context?.snapshot?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSettled: () => {
      // Always sync with the server after the mutation settles
      invalidateAll(queryClient);
    },
  });
}
