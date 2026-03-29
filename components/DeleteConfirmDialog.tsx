"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useKanbanStore } from "@/store/useKanbanStore";
import { useDeleteTask } from "@/hooks/useTasks";

export default function DeleteConfirmDialog() {
  const { deleteTargetTask, closeDeleteConfirm } = useKanbanStore();
  const { mutate: deleteTask, isPending } = useDeleteTask();

  function handleConfirm() {
    if (!deleteTargetTask) return;
    deleteTask(deleteTargetTask.id, { onSuccess: closeDeleteConfirm });
  }

  return (
    <Dialog
      open={!!deleteTargetTask}
      onClose={closeDeleteConfirm}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 700 }}>
        <WarningAmberIcon color="error" />
        Delete Task
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          Are you sure you want to delete{" "}
          <strong>&ldquo;{deleteTargetTask?.title}&rdquo;</strong>?{" "}
          This action cannot be undone.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={closeDeleteConfirm} disabled={isPending} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="error"
          disabled={isPending}
          startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : null}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
