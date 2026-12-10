
"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Box,
  IconButton,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

import type { GridColDef } from "@mui/x-data-grid";

import Breadcrumb from "../Layouts/Breadcrumb";
import DataTable from "../DataTable/DataTable";
import SearchData from "../DataTable/SearchData";
import ShowToast from "../Common/ShowToast";
import Add from "./Add";

import {
  apiGet,
  apiPatch,
  apiDelete,
} from "@/utils/endpoints/common";

import { API_BANNERS } from "@/utils/api/APIConstant";
import { fmtDate } from "@/utils/constance";

const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Banners", link: "#" },
];

const Banners = () => {
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data, isPending, refetch } = useQuery({
    queryKey: ["banners"],
    queryFn: () => apiGet(API_BANNERS),
  });

  const all: any[] = Array.isArray(data) ? data : [];

  const text = q.trim().toLowerCase();

  const rows = text
    ? all.filter((b) =>
        `${b.title || ""} ${b.description || ""} ${b.position || ""}`
          .toLowerCase()
          .includes(text)
      )
    : all;

  // ACTIVE / INACTIVE
  const toggleStatus = async (
    row: any,
    isActive: boolean
  ) => {
    try {
      const res = await apiPatch(
        `${API_BANNERS}/${row._id}`,
        { isActive }
      );

      if (res) {
        ShowToast(
          `${row.title}: ${isActive ? "Active" : "Inactive"}`,
          "success"
        );

        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to update banner status", "error");
    }
  };

  // DELETE BANNER
  const remove = async (row: any) => {
    if (
      !window.confirm(
        `Delete "${row.title}"? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await apiDelete(
        `${API_BANNERS}/${row._id}`
      );

      if (res) {
        ShowToast("Banner deleted successfully", "success");
        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to delete banner", "error");
    }
  };

  const columns: GridColDef[] = [
    {
      field: "image_url",
      headerName: "Image",
      width: 130,
      sortable: false,
      renderCell: (p) => {
        const src = p.value || p.row.image;

        return src ? (
          <img
            src={src}
            alt={p.row.title}
            style={{
              width: 100,
              height: 55,
              objectFit: "cover",
              borderRadius: 6,
            }}
          />
        ) : (
          <span style={{ color: "#aaa" }}>-</span>
        );
      },
    },
    {
      field: "title",
      headerName: "Title",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "description",
      headerName: "Description",
      minWidth: 200,
      flex: 1,
    },
    {
      field: "video_url",
      headerName: "Video",
      width: 110,
      sortable: false,
      renderCell: (p) =>
        p.value ? (
          <a
            href={p.value}
            target="_blank"
            rel="noreferrer"
          >
            View video
          </a>
        ) : (
          "-"
        ),
    },
    {
      field: "position",
      headerName: "Position",
      width: 120,
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 110,
      sortable: false,
      renderCell: (p) => (
        <Switch
          checked={!!p.value}
          onChange={(e) =>
            toggleStatus(p.row, e.target.checked)
          }
        />
      ),
    },
    {
      field: "createdAt",
      headerName: "Added",
      width: 170,
      valueFormatter: (v: any) => fmtDate(v),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (p) => (
        <Box display="flex" gap={1}>
          <Tooltip title="Edit banner">
            <IconButton
              color="primary"
              onClick={() => setEditing(p.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete banner">
            <IconButton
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

      <Box sx={{ width: "100%", marginBottom: "20px" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
          mb={2}
        >
          <Typography
            variant="h5"
            sx={{ fontWeight: "bold" }}
          >
            Banners
          </Typography>

          <SearchData
            handleSearch={setQ}
            handleAdd={setAdding}
            isAdd
            addLabel="Add banner"
          />
        </Box>

        <DataTable
          isLoading={isPending}
          rowData={rows}
          columns={columns}
        />
      </Box>

      {/* ADD BANNER */}
      {adding && (
        <Add
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            refetch();
          }}
        />
      )}

      {/* EDIT BANNER */}
      {editing && (
        <Add
          initialData={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      )}
    </>
  );
};

export default Banners;
