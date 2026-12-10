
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

import { API_OFFERS } from "@/utils/api/APIConstant";
import { fmtDate } from "@/utils/constance";

const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Offers & Discounts", link: "#" },
];

const Offers = () => {
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data, isPending, refetch } = useQuery({
    queryKey: ["offers"],
    queryFn: () => apiGet(API_OFFERS),
  });

  const all: any[] = Array.isArray(data) ? data : [];
  const text = q.trim().toLowerCase();

  const rows = (
    text
      ? all.filter((offer) =>
          `${offer.title || ""} ${
            offer.description || ""
          } ${offer.discount || ""}`
            .toLowerCase()
            .includes(text)
        )
      : all
  ).map((offer) => ({
    ...offer,
    id: offer._id,
  }));

  const toggleStatus = async (
    row: any,
    active: boolean
  ) => {
    try {
      const res = await apiPatch(
        `${API_OFFERS}/${row._id}`,
        { isActive: active }
      );

      if (res) {
        ShowToast(
          `${row.title}: ${active ? "Active" : "Inactive"}`,
          "success"
        );
        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to update offer status", "error");
    }
  };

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
        `${API_OFFERS}/${row._id}`
      );

      if (res) {
        ShowToast("Offer deleted successfully", "success");
        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to delete offer", "error");
    }
  };

  const columns: GridColDef[] = [
    {
      field: "image_url",
      headerName: "Image",
      width: 110,
      sortable: false,
      renderCell: (p) =>
        p.value ? (
          <img
            src={p.value}
            alt={p.row.title}
            style={{
              width: 65,
              height: 55,
              objectFit: "cover",
              borderRadius: 6,
            }}
          />
        ) : (
          <span>-</span>
        ),
    },
    {
      field: "title",
      headerName: "Title",
      minWidth: 150,
      flex: 1,
    },
    {
      field: "description",
      headerName: "Description",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "discount",
      headerName: "Discount",
      width: 130,
    },
    {
      field: "video_url",
      headerName: "Video",
      width: 100,
      sortable: false,
      renderCell: (p) =>
        p.value ? (
          <a
            href={p.value}
            target="_blank"
            rel="noreferrer"
          >
            View Video
          </a>
        ) : (
          "-"
        ),
    },
    {
      field: "isActive",
      headerName: "Active",
      width: 100,
      sortable: false,
      renderCell: (p) => (
        <Switch
          checked={p.value === true}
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
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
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

      <Box sx={{ width: "100%", mb: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
          mb={2}
        >
          <Typography variant="h5" fontWeight="bold">
            Offers & Discounts
          </Typography>

          <SearchData
            handleSearch={setQ}
            handleAdd={setAdding}
            isAdd
            addLabel="Add Offer"
          />
        </Box>

        <DataTable
          isLoading={isPending}
          rowData={rows}
          columns={columns}
        />
      </Box>

      {adding && (
        <Add
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            refetch();
          }}
        />
      )}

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

export default Offers;
