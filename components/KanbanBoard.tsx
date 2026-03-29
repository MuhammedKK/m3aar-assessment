"use client";

/**
 * Main Kanban board component.
 * Manages the DragDropContext and dispatches column moves via React Query mutations.
 */
import { useCallback } from "react";
import { Box } from "@mui/material";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { useMoveTask } from "@/hooks/useTasks";
import KanbanColumn from "@/components/KanbanColumn";
import TaskDialog from "@/components/TaskDialog";
import type { Column } from "@/types";

const COLUMNS: Column[] = ["backlog", "in_progress", "review", "done"];

interface KanbanBoardProps {
  searchQuery: string;
}

export default function KanbanBoard({ searchQuery }: KanbanBoardProps) {
  const { mutate: moveTask } = useMoveTask();

  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { draggableId, destination } = result;
      if (!destination) return; // dropped outside any column

      const targetColumn = destination.droppableId as Column;
      const taskId = Number(draggableId);

      // Fire the optimistic mutation to move the task
      moveTask({ id: taskId, column: targetColumn });
    },
    [moveTask]
  );

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flex: 1,
            overflowX: "auto",
            alignItems: "flex-start",
            pb: 2,
          }}
        >
          {COLUMNS.map((col) => (
            <KanbanColumn key={col} column={col} searchQuery={searchQuery} />
          ))}
        </Box>
      </DragDropContext>

      {/* Global task create/edit dialog */}
      <TaskDialog />
    </>
  );
}
