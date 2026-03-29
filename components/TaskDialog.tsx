"use client";

/**
 * Modal dialog for creating and editing tasks.
 * Used for both create (editingTask = null) and update (editingTask set).
 */
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  CircularProgress,
  type SelectChangeEvent,
} from "@mui/material";
import { useKanbanStore } from "@/store/useKanbanStore";
import { useCreateTask, useUpdateTask } from "@/hooks/useTasks";
import type { Column } from "@/types";

const COLUMNS: { value: Column; label: string }[] = [
  { value: "backlog", label: "Backlog" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "done", label: "Done" },
];

export default function TaskDialog() {
  const { dialogOpen, editingTask, defaultColumn, closeDialog } =
    useKanbanStore();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [column, setColumn] = useState<Column>("backlog");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});

  const { mutate: createTask, isPending: isCreating } = useCreateTask();
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask();

  const isPending = isCreating || isUpdating;
  const isEditing = !!editingTask;

  // Sync form fields when dialog opens
  useEffect(() => {
    if (dialogOpen) {
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description);
        setColumn(editingTask.column);
      } else {
        setTitle("");
        setDescription("");
        setColumn(defaultColumn ?? "backlog");
      }
      setErrors({});
    }
  }, [dialogOpen, editingTask, defaultColumn]);

  function validate() {
    const errs: { title?: string; description?: string } = {};
    if (!title.trim()) errs.title = "Title is required";
    if (!description.trim()) errs.description = "Description is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;

    if (isEditing && editingTask) {
      updateTask(
        { id: editingTask.id, title: title.trim(), description: description.trim(), column },
        { onSuccess: closeDialog }
      );
    } else {
      createTask(
        { title: title.trim(), description: description.trim(), column },
        { onSuccess: closeDialog }
      );
    }
  }

  return (
    <Dialog
      open={dialogOpen}
      onClose={closeDialog}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEditing ? "Edit Task" : "Create New Task"}
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {/* Title */}
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            fullWidth
            autoFocus
            size="small"
          />

          {/* Description */}
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={!!errors.description}
            helperText={errors.description}
            fullWidth
            multiline
            rows={3}
            size="small"
          />

          {/* Column selector */}
          <FormControl fullWidth size="small">
            <InputLabel>Column</InputLabel>
            <Select
              value={column}
              label="Column"
              onChange={(e: SelectChangeEvent) =>
                setColumn(e.target.value as Column)
              }
            >
              {COLUMNS.map((c) => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={closeDialog} disabled={isPending} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isPending}
          startIcon={isPending ? <CircularProgress size={16} /> : null}
        >
          {isEditing ? "Save Changes" : "Create Task"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
