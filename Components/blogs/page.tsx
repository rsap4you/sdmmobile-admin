"use client";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import type { GridColDef } from "@mui/x-data-grid";

import Breadcrumb from "../Layouts/Breadcrumb";
import DataTable from "../DataTable/DataTable";
import SearchData from "../DataTable/SearchData";
import ShowToast from "../Common/ShowToast";
import Add from "./Add";
import { apiGet, apiPatch, apiDelete } from "@/utils/endpoints/common";
import { API_BLOGS } from "@/utils/api/APIConstant";
import { fmtDate } from "@/utils/constance";

const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Blogs", link: "#" },
];

const Blogs = () => {
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [viewing, setViewing] = useState<any>(null);

  const { data, isPending, refetch } = useQuery({
    queryKey: ["blogs"],
    queryFn: () => apiGet(API_BLOGS),
  });

  const all: any[] = Array.isArray(data) ? data : [];
  const text = q.trim().toLowerCase();

  // Search by title, platform and description
  const rows = (
    text
      ? all.filter((b) =>
          `${b.title || ""} ${b.platform || ""} ${b.description || ""}`
            .toLowerCase()
            .includes(text)
        )
      : all
  ).map((b) => ({ ...b, id: b._id }));

  // Show / hide on website
  const toggle = async (row: any, isActive: boolean) => {
    try {
      const res = await apiPatch(`${API_BLOGS}/${row._id}`, { isActive });
      if (res) {
        ShowToast(`${row.title}: ${isActive ? "Visible" : "Hidden"}`, "success");
        refetch();
      }
    } catch {
      ShowToast("Unable to update", "error");
    }
  };

  // Delete blog
  const remove = async (row: any) => {
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
    try {
      const res = await apiDelete(`${API_BLOGS}/${row._id}`);
      if (res) {
        ShowToast("Blog deleted", "success");
        refetch();
      }
    } catch {
      ShowToast("Unable to delete", "error");
    }
  };

  const columns: GridColDef[] = [
    {
      field: "thumbnail",
      headerName: "Thumb",
      width: 90,
      sortable: false,
      renderCell: (p) =>
        p.value ? (
          <img
            src={p.value}
            alt={p.row.title}
            style={{ width: 64, height: 46, objectFit: "cover", borderRadius: 6 }}
          />
        ) : (
          <span style={{ color: "#aaa" }}>-</span>
        ),
    },

    { field: "title", headerName: "Title", minWidth: 160, flex: 1 },

    {
      field: "description",
      headerName: "Description",
      minWidth: 220,
      flex: 1.5,
      sortable: false,
      renderCell: (p) =>
        p.value ? (
          <Tooltip title={p.value} placement="bottom-start">
            <span
              style={{
                display: "block",
                width: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {p.value}
            </span>
          </Tooltip>
        ) : (
          <span style={{ color: "#aaa" }}>-</span>
        ),
    },

    {
      field: "platform",
      headerName: "Platform",
      width: 110,
      renderCell: (p) => <Chip size="small" label={p.value} />,
    },

    {
      field: "url",
      headerName: "Link",
      width: 80,
      sortable: false,
      renderCell: (p) => (
        <a href={p.value} target="_blank" rel="noopener noreferrer">
          Open
        </a>
      ),
    },

    {
      field: "isActive",
      headerName: "Visible",
      width: 90,
      sortable: false,
      renderCell: (p) => (
        <Switch
          checked={!!p.value}
          onChange={(e) => toggle(p.row, e.target.checked)}
        />
      ),
    },

    {
      field: "createdAt",
      headerName: "Added",
      width: 150,
      valueFormatter: (v: string) => fmtDate(v),
    },

    // View, Edit and Delete buttons
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (p) => (
        <Box display="flex" alignItems="center">
          <Tooltip title="View">
            <IconButton size="small" onClick={() => setViewing(p.row)}>
              <VisibilityIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Edit">
            <IconButton
              size="small"
              color="primary"
              onClick={() => setEditing(p.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="error"
              onClick={() => remove(p.row)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Breadcrumb data={breadcrumbData} />

      <Box sx={{ width: "100%", mb: "20px" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
          mb={2}
        >
          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
            Blogs
          </Typography>

          <SearchData
            handleSearch={setQ}
            handleAdd={setAdding}
            isAdd
            addLabel="Add blog"
          />
        </Box>

        <DataTable isLoading={isPending} rowData={rows} columns={columns} />
      </Box>

      {/* Add blog modal */}
      {adding && (
        <Add
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            refetch();
          }}
        />
      )}

      {/* Edit blog modal */}
      {editing && (
        <Add
          editData={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      )}

      {/* View blog details */}
      <Dialog
        open={!!viewing}
        onClose={() => setViewing(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{viewing?.title}</DialogTitle>

        <DialogContent dividers>
          {viewing?.thumbnail && (
            <img
              src={viewing.thumbnail}
              alt={viewing.title}
              style={{
                width: "100%",
                maxHeight: 260,
                objectFit: "cover",
                borderRadius: 8,
                marginBottom: 16,
              }}
            />
          )}

          <Box display="flex" alignItems="center" gap={1} mb={2} flexWrap="wrap">
            <Chip size="small" label={viewing?.platform} />
            <Chip
              size="small"
              color={viewing?.isActive ? "success" : "default"}
              label={viewing?.isActive ? "Visible" : "Hidden"}
            />
            {viewing?.createdAt && (
              <Typography variant="caption" color="text.secondary">
                Added: {fmtDate(viewing.createdAt)}
              </Typography>
            )}
          </Box>

          <Typography variant="subtitle2" gutterBottom>
            Description
          </Typography>
          <Typography
            variant="body2"
            sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word", mb: 2 }}
          >
            {viewing?.description || "No description added."}
          </Typography>

          <Typography variant="subtitle2" gutterBottom>
            Link
          </Typography>
          <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
            <a href={viewing?.url} target="_blank" rel="noopener noreferrer">
              {viewing?.url}
            </a>
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              const row = viewing;
              setViewing(null);
              setEditing(row);
            }}
          >
            Edit
          </Button>
          <Button variant="contained" onClick={() => setViewing(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Blogs;