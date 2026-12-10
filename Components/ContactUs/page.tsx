
"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

import type { GridColDef } from "@mui/x-data-grid";

import Breadcrumb from "../Layouts/Breadcrumb";
import DataTable from "../DataTable/DataTable";
import SearchData from "../DataTable/SearchData";
import ShowToast from "../Common/ShowToast";

import {
  apiGet,
  apiDelete,
} from "@/utils/endpoints/common";

import { API_MESSAGES } from "@/utils/api/APIConstant";
import { fmtDate } from "@/utils/constance";

type ContactMessage = {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  createdAt?: string;
};

const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Contact Messages", link: "#" },
];

const ContactUs = () => {
  const [q, setQ] = useState("");
  const [selected, setSelected] =
    useState<ContactMessage | null>(null);

  const { data, isPending, refetch } = useQuery({
    queryKey: ["contact-messages"],
    queryFn: () => apiGet(API_MESSAGES),
  });

  const all: ContactMessage[] = Array.isArray(data)
    ? data
    : data?.messages || data?.data || [];

  const text = q.trim().toLowerCase();

  const rows = (
    text
      ? all.filter((item) =>
          `${item.name || ""} ${item.email || ""} ${
            item.phone || ""
          } ${item.message || ""}`
            .toLowerCase()
            .includes(text)
        )
      : all
  ).map((item) => ({
    ...item,
    id: item._id,
  }));

  // Delete message
  const remove = async (row: ContactMessage) => {
    if (
      !window.confirm(
        `Delete message from "${row.name}"?`
      )
    ) {
      return;
    }

    try {
      const res = await apiDelete(
        `${API_MESSAGES}/${row._id}`
      );

      if (res) {
        ShowToast(
          "Contact message deleted successfully",
          "success"
        );

        if (selected?._id === row._id) {
          setSelected(null);
        }

        refetch();
      }
    } catch (error) {
      console.error(error);
      ShowToast("Unable to delete message", "error");
    }
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "Customer Name",
      minWidth: 150,
      flex: 1,
    },
    {
      field: "email",
      headerName: "Email",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 140,
    },
    {
      field: "message",
      headerName: "Message",
      minWidth: 200,
      flex: 1,
      renderCell: (p) => (
        <Typography
          variant="body2"
          sx={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            width: "100%",
          }}
        >
          {p.value || "-"}
        </Typography>
      ),
    },
    {
      field: "createdAt",
      headerName: "Date",
      width: 170,
      valueFormatter: (v: string) => fmtDate(v),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 110,
      sortable: false,
      filterable: false,
      renderCell: (p) => (
        <Box display="flex" alignItems="center">
          <Tooltip title="View Message">
            <IconButton
              color="primary"
              onClick={() => setSelected(p.row)}
            >
              <VisibilityIcon />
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
            Contact Messages
          </Typography>

          <SearchData
            handleSearch={setQ}
            isAdd={false}
          />
        </Box>

        <DataTable
          isLoading={isPending}
          rowData={rows}
          columns={columns}
        />
      </Box>

      {/* View Message Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Customer Message
        </DialogTitle>

        <DialogContent dividers>
          {selected && (
            <Box display="flex" flexDirection="column" gap={2}>
              <Box>
                <Typography color="text.secondary" variant="caption">
                  Customer Name
                </Typography>
                <Typography fontWeight="bold">
                  {selected.name || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography color="text.secondary" variant="caption">
                  Email
                </Typography>
                <Typography>
                  {selected.email || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography color="text.secondary" variant="caption">
                  Phone
                </Typography>
                <Typography>
                  {selected.phone || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography color="text.secondary" variant="caption">
                  Message
                </Typography>
                <Typography sx={{ whiteSpace: "pre-wrap" }}>
                  {selected.message || "-"}
                </Typography>
              </Box>

              <Box>
                <Typography color="text.secondary" variant="caption">
                  Received Date
                </Typography>
                <Typography>
                  {selected.createdAt
                    ? fmtDate(selected.createdAt)
                    : "-"}
                </Typography>
              </Box>

              {selected.phone && (
                <Button
                  variant="contained"
                  color="success"
                  component="a"
                  href={`https://wa.me/${selected.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Contact on WhatsApp
                </Button>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelected(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ContactUs;
