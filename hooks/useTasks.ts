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
      const fetched = allPages.reduce((acc, p) => acc + p.data.length, 0);
      // If we've fetched all items, there's no next page
      return fetched < lastPage.total ? allPages.length + 1 : undefined;
    },
    staleTime: 1000 * 30, // 30 seconds cache
  });
}

// ─── Create Task ─────────────────────────────────────────────────────────────
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: (newTask) => {
      // Invalidate only the affected column's queries
      queryClient.invalidateQueries({
        queryKey: taskKeys.byColumn(newTask.column, ""),
      });
      // Invalidate all search variants for this column
      queryClient.invalidateQueries({
        predicate: (q) =>
          Array.isArray(q.queryKey) &&
          q.queryKey[0] === "tasks" &&
          q.queryKey[1] === newTask.column,
      });
    },
  });
}

// ─── Update Task ─────────────────────────────────────────────────────────────
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),
    onSuccess: () => {
      // Invalidate all task queries to refresh every column
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

// ─── Delete Task ─────────────────────────────────────────────────────────────
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

// ─── Optimistic Drag & Drop Column Move ───────────────────────────────────────
export function useMoveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) => updateTask(payload),
    // Optimistic update: immediately move the task in the cache
    onMutate: async (payload) => {
      const { id, column: targetColumn } = payload;
      if (!targetColumn) return;

      // Cancel ongoing refetches to avoid overwriting our optimistic update
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      // Snapshot all column queries so we can roll back on error
      const snapshot = queryClient.getQueriesData<
        InfiniteData<{ data: Task[]; total: number }>
      >({ queryKey: taskKeys.all });

      // Optimistically remove the task from its current column and add to target
      queryClient.setQueriesData<InfiniteData<{ data: Task[]; total: number }>>(
        { queryKey: taskKeys.all },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data
                .filter((t) => t.id !== id)
                .concat(
                  page.data
                    .filter((t) => t.id === id)
                    .map((t) => ({ ...t, column: targetColumn }))
                ),
            })),
          };
        }
      );

      return { snapshot };
    },
    onError: (_err, _vars, context) => {
      // Roll back to the previous state on error
      if (context?.snapshot) {
        context.snapshot.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}
