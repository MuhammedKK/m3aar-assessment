"use client";

import {
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Chip,
  Box,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { Draggable } from "@hello-pangea/dnd";
import type { Task, Column } from "@/types";
import { useKanbanStore } from "@/store/useKanbanStore";
import { useDeleteTask } from "@/hooks/useTasks";

// Chip color mapping per column
const chipColors: Record<Column, "warning" | "info" | "secondary" | "success"> =
  {
    backlog: "warning",
    in_progress: "info",
    review: "secondary",
    done: "success",
  };

const chipLabels: Record<Column, string> = {
  backlog: "TODO",
  in_progress: "IN PROGRESS",
  review: "REVIEW",
  done: "DONE",
};

interface TaskCardProps {
  task: Task;
  index: number;
}

export default function TaskCard({ task, index }: TaskCardProps) {
  const openEditDialog = useKanbanStore((s) => s.openEditDialog);
  const { mutate: deleteTask, isPending } = useDeleteTask();

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          sx={{
            mb: 1.5,
            borderRadius: 2,
            boxShadow: snapshot.isDragging
              ? "0 8px 24px rgba(0,0,0,0.18)"
              : "0 1px 4px rgba(0,0,0,0.08)",
            transform: snapshot.isDragging ? "rotate(1.5deg)" : undefined,
            transition: "box-shadow 0.2s, transform 0.1s",
            bgcolor: "white",
            cursor: "grab",
          }}
        >
          <CardContent sx={{ pb: 0, pt: 1.5, px: 2 }}>
            {/* Drag handle row */}
            <Box
              sx={{ display: "flex", alignItems: "center", mb: 0.5 }}
              {...provided.dragHandleProps}
            >
              <DragIndicatorIcon
                sx={{ color: "grey.400", fontSize: 18, mr: 0.5 }}
              />
              <Typography
                variant="subtitle2"
                fontWeight={700}
                sx={{ flex: 1, lineHeight: 1.3 }}
              >
                {task.title}
              </Typography>
            </Box>

            {/* Description */}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontSize: "0.78rem",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {task.description}
            </Typography>
          </CardContent>

          <CardActions sx={{ px: 2, pt: 1, pb: 1.5, justifyContent: "space-between" }}>
            {/* Column badge */}
            <Chip
              label={chipLabels[task.column]}
              color={chipColors[task.column]}
              size="small"
              sx={{ fontWeight: 600, fontSize: "0.65rem", height: 20 }}
            />

            {/* Action buttons */}
            <Box>
              <IconButton
                size="small"
                onClick={() => openEditDialog(task)}
                sx={{ color: "grey.600", "&:hover": { color: "primary.main" } }}
              >
                <EditIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                size="small"
                disabled={isPending}
                onClick={() => deleteTask(task.id)}
                sx={{ color: "grey.600", "&:hover": { color: "error.main" } }}
              >
                <DeleteIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </CardActions>
        </Card>
      )}
    </Draggable>
  );
}
