"use client";

import { useCallback } from "react";
import { Box } from "@mui/material";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import confetti from "canvas-confetti";
import { useMoveTask } from "@/hooks/useTasks";
import KanbanColumn from "@/components/KanbanColumn";
import TaskDialog from "@/components/TaskDialog";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import type { Column } from "@/types";

const COLUMNS: Column[] = ["backlog", "in_progress", "review", "done"];

interface KanbanBoardProps {
  searchQuery: string;
}

function fireDoneConfetti() {
  // First burst from the left
  confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0, y: 0.65 } });
  // Second burst from the right
  confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1, y: 0.65 } });
}

export default function KanbanBoard({ searchQuery }: KanbanBoardProps) {
  const { mutate: moveTask } = useMoveTask();

  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { draggableId, source, destination } = result;
      if (!destination) return;

      const sourceColumn = source.droppableId as Column;
      const targetColumn = destination.droppableId as Column;

      // No-op if dropped in the same column at the same position
      if (sourceColumn === targetColumn && source.index === destination.index) return;

      moveTask({ id: Number(draggableId), column: targetColumn });

      // Fire confetti only when a task is moved INTO done (not when it was already done)
      if (targetColumn === "done" && sourceColumn !== "done") {
        fireDoneConfetti();
      }
    },
    [moveTask]
  );

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <Box sx={{ display: "flex", gap: 2, flex: 1, overflowX: "auto", pb: 2 }}>
          {COLUMNS.map((col) => (
            <KanbanColumn key={col} column={col} searchQuery={searchQuery} />
          ))}
        </Box>
      </DragDropContext>

      <TaskDialog />
      <DeleteConfirmDialog />
    </>
  );
}
