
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

import { API_SECOND_HAND } from "@/utils/api/APIConstant";
import { fmtDate } from "@/utils/constance";

const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Second-hand Mobiles", link: "#" },
];

const SecondHand = () => {
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data, isPending, refetch } = useQuery({
    queryKey: ["second-hand"],
    queryFn: () => apiGet(API_SECOND_HAND),
  });

  const all: any[] = Array.isArray(data) ? data : [];

  const text = q.trim().toLowerCase();

  const rows = (
    text
      ? all.filter((p) =>
          `${p.name || ""} ${p.brand || ""} ${
            p.condition || ""
          } ${p.colour || ""}`
            .toLowerCase()
            .includes(text)
        )
      : all
  ).map((p) => ({
    ...p,
    id: p._id,
  }));

  // Available / Sold switch
  const toggleStatus = async (
    row: any,
    available: boolean
  ) => {
    try {
      const res = await apiPatch(
        `${API_SECOND_HAND}/${row._id}`,
        {
          status: available ? "available" : "sold",
        }
      );

      if (res) {
        ShowToast(
          `${row.name}: ${
            available ? "Available" : "Sold"
          }`,
          "success"
        );

        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to update status", "error");
    }
  };

  // Delete phone
  const remove = async (row: any) => {
    if (
      !window.confirm(
        `Delete "${row.name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await apiDelete(
        `${API_SECOND_HAND}/${row._id}`
      );

      if (res) {
        ShowToast("Phone deleted successfully", "success");
        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to delete phone", "error");
    }
  };

  // Table columns
  const columns: GridColDef[] = [
    {
      field: "images",
      headerName: "Image",
      width: 100,
      sortable: false,
      renderCell: (p) => {
        const src = p.value?.[0];

        return src ? (
          <img
            src={src}
            alt={p.row.name}
            style={{
              width: 60,
              height: 60,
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
      field: "name",
      headerName: "Name",
      minWidth: 160,
      flex: 1,
    },

    {
      field: "brand",
      headerName: "Brand",
      width: 110,
    },

    {
      field: "condition",
      headerName: "Condition",
      width: 110,
    },

    {
      field: "storage",
      headerName: "Storage",
      width: 100,
    },

    {
      field: "ram",
      headerName: "RAM",
      width: 80,
    },

    {
      field: "price",
      headerName: "Price",
      width: 110,
      valueFormatter: (v: number) => `₹${v}`,
    },

    {
      field: "status",
      headerName: "Available",
      width: 110,
      sortable: false,
      renderCell: (p) => (
        <Switch
          checked={p.value === "available"}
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
      valueFormatter: (v: string) => fmtDate(v),
    },

    // Edit and Delete buttons
    {
      field: "actions",
      headerName: "Actions",
      width: 130,
      sortable: false,
      filterable: false,
      renderCell: (p) => (
        <Box display="flex" alignItems="center">
          <Tooltip title="Edit">
            <IconButton
              color="primary"
              onClick={() => setEditing(p.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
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

      <Box
        sx={{
          width: "100%",
          marginBottom: "20px",
        }}
      >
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
            Second-hand Mobiles
          </Typography>

          <SearchData
            handleSearch={setQ}
            handleAdd={setAdding}
            isAdd
            addLabel="Add phone"
          />
        </Box>

        <DataTable
          isLoading={isPending}
          rowData={rows}
          columns={columns}
        />
      </Box>

      {/* Add phone modal */}
      {adding && (
        <Add
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            refetch();
          }}
        />
      )}

      {/* Edit phone modal */}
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
    </>
  );
};

export default SecondHand;
