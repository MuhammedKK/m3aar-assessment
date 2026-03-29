"use client";

/**
 * Main page — renders the top header (logo + search) and the Kanban board.
 */
import { useState, useCallback } from "react";
import { Box, Typography, InputAdornment, TextField, Paper } from "@mui/material";
import GridViewIcon from "@mui/icons-material/GridView";
import SearchIcon from "@mui/icons-material/Search";
import KanbanBoard from "@/components/KanbanBoard";
import { useKanbanStore } from "@/store/useKanbanStore";
import { useDebounce } from "@/hooks/useDebounce";

export default function Home() {
  const { searchQuery, setSearchQuery } = useKanbanStore();
  const [inputValue, setInputValue] = useState(searchQuery);

  // Debounce the search to avoid firing a query on every keystroke
  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value);
    },
    [setSearchQuery]
  );

  useDebounce(inputValue, 400, handleSearch);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ── Top Header ── */}
      <Paper
        elevation={0}
        square
        sx={{
          px: 3,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid #E2E5EA",
          bgcolor: "white",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Logo + Title */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              bgcolor: "primary.main",
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GridViewIcon sx={{ color: "white", fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={800} lineHeight={1}>
              KANBAN BOARD
            </Typography>
          </Box>
        </Box>

        {/* Search Bar */}
        <TextField
          placeholder="Search tasks..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          size="small"
          sx={{ width: 260 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "grey.400" }} />
                </InputAdornment>
              ),
              sx: { borderRadius: 2, bgcolor: "#F8F9FB", fontSize: "0.85rem" },
            },
          }}
        />
      </Paper>

      {/* ── Board Content ── */}
      <Box
        sx={{
          flex: 1,
          p: 3,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <KanbanBoard searchQuery={searchQuery} />
      </Box>
    </Box>
  );
}
