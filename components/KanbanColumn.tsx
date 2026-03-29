"use client";

/**
 * A single Kanban column. Renders task cards and handles infinite scroll.
 * Uses @hello-pangea/dnd Droppable for drag-and-drop targets.
 */
import { useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Skeleton,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Droppable } from "@hello-pangea/dnd";
import { useKanbanStore } from "@/store/useKanbanStore";
import { useColumnTasks } from "@/hooks/useTasks";
import TaskCard from "@/components/TaskCard";
import type { Column } from "@/types";

// Visual config per column
const columnConfig: Record<
  Column,
  { label: string; dotColor: string; chipBg: string }
> = {
  backlog: {
    label: "TO DO",
    dotColor: "#F97316",
    chipBg: "rgba(249,115,22,0.12)",
  },
  in_progress: {
    label: "IN PROGRESS",
    dotColor: "#3B82F6",
    chipBg: "rgba(59,130,246,0.12)",
  },
  review: {
    label: "IN REVIEW",
    dotColor: "#F59E0B",
    chipBg: "rgba(245,158,11,0.12)",
  },
  done: {
    label: "DONE",
    dotColor: "#22C55E",
    chipBg: "rgba(34,197,94,0.12)",
  },
};

interface KanbanColumnProps {
  column: Column;
  searchQuery: string;
}

export default function KanbanColumn({ column, searchQuery }: KanbanColumnProps) {
  const openCreateDialog = useKanbanStore((s) => s.openCreateDialog);
  const config = columnConfig[column];

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = useColumnTasks(column, searchQuery);

  // Flatten all pages into a single list, deduplicating by id in case
  // optimistic updates temporarily produce duplicates during refetch.
  const seen = new Set<number>();
  const tasks = (data?.pages.flatMap((p) => p.data) ?? []).filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });

  // Use the max total across all pages (the most recent server value)
  const total = Math.max(...(data?.pages.map((p) => p.total) ?? [0]));

  // ── Infinite Scroll via IntersectionObserver ─────────────────────────────
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleObserver]);

  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        minWidth: 220,
        maxWidth: 280,
        bgcolor: "#F8F9FB",
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* ── Column Header ── */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid #EAEDF1",
        }}
      >
        {/* Colored dot */}
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            bgcolor: config.dotColor,
            flexShrink: 0,
          }}
        />

        {/* Column label */}
        <Typography
          variant="caption"
          fontWeight={700}
          sx={{ flex: 1, color: "text.secondary", letterSpacing: 0.8, fontSize: "0.7rem" }}
        >
          {config.label}
        </Typography>

        {/* Task count badge */}
        <Chip
          label={isLoading ? "…" : total}
          size="small"
          sx={{
            bgcolor: config.chipBg,
            color: config.dotColor,
            fontWeight: 700,
            fontSize: "0.7rem",
            height: 20,
            "& .MuiChip-label": { px: 1 },
          }}
        />
      </Box>

      {/* ── Droppable Task List ── */}
      <Droppable droppableId={column}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              flex: 1,
              overflowY: "auto",
              px: 1.5,
              pt: 1.5,
              minHeight: 100,
              bgcolor: snapshot.isDraggingOver
                ? "rgba(59,130,246,0.04)"
                : "transparent",
              transition: "background-color 0.2s",
            }}
          >
            {/* Loading skeletons — only on first load, not on background refetch */}
            {isLoading && tasks.length === 0 &&
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton
                  key={i}
                  variant="rounded"
                  height={90}
                  sx={{ mb: 1.5, borderRadius: 2 }}
                />
              ))}

            {/* Error state */}
            {isError && (
              <Alert severity="error" sx={{ mb: 1, fontSize: "0.75rem" }}>
                Failed to load tasks
              </Alert>
            )}

            {/* Task cards */}
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}

            {/* Empty state */}
            {!isLoading && tasks.length === 0 && (
              <Typography
                variant="caption"
                color="text.disabled"
                sx={{ display: "block", textAlign: "center", py: 3 }}
              >
                No tasks
              </Typography>
            )}

            {/* Infinite scroll sentinel */}
            <Box ref={sentinelRef} sx={{ height: 1 }} />

            {/* Loading more indicator */}
            {isFetchingNextPage && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
                <CircularProgress size={20} />
              </Box>
            )}

            {provided.placeholder}
          </Box>
        )}
      </Droppable>

      {/* ── Add Task Button ── */}
      <Box sx={{ px: 1.5, py: 1.5, borderTop: "1px solid #EAEDF1" }}>
        <Button
          fullWidth
          size="small"
          startIcon={<AddIcon />}
          onClick={() => openCreateDialog(column)}
          sx={{
            color: "text.secondary",
            fontWeight: 600,
            fontSize: "0.78rem",
            textTransform: "none",
            justifyContent: "center",
            "&:hover": { bgcolor: "rgba(0,0,0,0.04)", color: "text.primary" },
          }}
        >
          Add task
        </Button>
      </Box>
    </Paper>
  );
}
