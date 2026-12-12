
"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import {
  Box,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Tooltip,
  Typography,
  Button,
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteIcon from "@mui/icons-material/Delete";
import PlaceIcon from "@mui/icons-material/Place";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ImageIcon from "@mui/icons-material/Image";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";

import type { GridColDef } from "@mui/x-data-grid";

import Breadcrumb from "../Layouts/Breadcrumb";
import DataTable from "../DataTable/DataTable";
import SearchData from "../DataTable/SearchData";
import ShowToast from "../Common/ShowToast";
import Details from "./Details";

import {
  apiGet,
  apiPatch,
  apiDelete,
} from "@/utils/endpoints/common";

import { API_REPAIRS } from "@/utils/api/APIConstant";

import {
  STATUSES,
  STATUS_COLOR,
  fmtDate,
  inr,
} from "@/utils/constance";

// Breadcrumb
const breadcrumbData = [
  { name: "Home", link: "/dashboard" },
  { name: "Repairs", link: "#" },
];

// Get Google Maps URL
const getMapUrl = (repair: any): string => {
  const lat = Number(repair.location?.lat);
  const lng = Number(repair.location?.lng);

  if (
    repair.location?.lat == null ||
    repair.location?.lng == null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return "";
  }

  return `https://www.google.com/maps?q=${lat},${lng}`;
};

// Get complete customer address
const getCustomerAddress = (repair: any): string => {
  const address = repair.address || {};

  return [
    address.line1,
    address.line2,
    address.landmark,
    address.city,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");
};

// Get WhatsApp URL
const getWhatsAppUrl = (repair: any): string => {
  let phone = String(
    repair.whatsapp || repair.phone || ""
  ).replace(/\D/g, "");

  // Indian mobile number
  if (phone.length === 10) {
    phone = "91" + phone;
  } else if (phone.length === 11 && phone.startsWith("0")) {
    phone = "91" + phone.slice(1);
  }

  const mapUrl = getMapUrl(repair);
  const address = getCustomerAddress(repair);

  const message = `
Hello ${repair.name || "Customer"},

Thank you for choosing SDM Mobile Vatva.

REPAIR BOOKING DETAILS

Ticket: ${repair.ticket || "-"}
Customer: ${repair.name || "-"}
Phone: ${repair.phone || "-"}
Email: ${repair.email || "-"}

DEVICE DETAILS

Brand: ${repair.brand || "-"}
Company: ${repair.company || "-"}
Model: ${repair.model || "-"}
IMEI: ${repair.imei || "-"}

REPAIR DETAILS

Issue: ${repair.issue || "-"}
Notes: ${repair.notes || "-"}

PICKUP DETAILS

Pickup Mode: ${repair.pickup || "-"}
Address: ${address || "Not provided"}

GPS Location:
${mapUrl || "GPS location not shared"}

Thank you,
SDM Mobile Vatva
`.trim();

  const baseUrl = phone
    ? `https://wa.me/${phone}`
    : "https://wa.me/";

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
};

// Main Repairs Component
const Repairs = () => {
  const params = useSearchParams();

  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(
    params.get("status") || ""
  );

  const [selected, setSelected] = useState<any>(null);

  // Search debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q.trim());
    }, 400);

    return () => clearTimeout(t);
  }, [q]);

  // Fetch repairs
  const { data, isPending, refetch } = useQuery({
    queryKey: ["repairs", search, status],

    queryFn: () =>
      apiGet(API_REPAIRS, {
        q: search || undefined,
        status: status || undefined,
      }),
  });

  const rows = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  // Update repair status
  const changeStatus = async (
    row: any,
    value: string
  ) => {
    const res = await apiPatch(
      `${API_REPAIRS}/${row._id}`,
      { status: value }
    );

    if (res) {
      ShowToast(
        `${row.ticket} → ${value}`,
        "success"
      );

      refetch();
    }
  };

  // Delete repair
  const remove = async (row: any) => {
    if (
      !window.confirm(
        `Delete repair ${row.ticket}? This cannot be undone.`
      )
    ) {
      return;
    }

    const res = await apiDelete(
      `${API_REPAIRS}/${row._id}`
    );

    if (res) {
      ShowToast("Repair deleted", "success");
      refetch();
    }
  };

  // All repair table columns
  const columns: GridColDef[] = [
    // TICKET
    {
      field: "ticket",
      headerName: "Ticket",
      width: 125,
      renderCell: (p) => (
        <Typography fontWeight="bold" fontSize={13}>
          {p.row.ticket || "-"}
        </Typography>
      ),
    },

    // CUSTOMER DETAILS
    {
      field: "name",
      headerName: "Customer Details",
      width: 230,
      sortable: true,
      renderCell: (p) => (
        <Box py={1} sx={{ whiteSpace: "normal" }}>
          <Typography fontWeight="bold" fontSize={13}>
            {p.row.name || "-"}
          </Typography>

          <Typography fontSize={12} color="text.secondary">
            <PhoneIcon
              sx={{
                fontSize: 13,
                verticalAlign: "middle",
                mr: 0.5,
              }}
            />
            {p.row.phone || "-"}
          </Typography>

          <Typography
            fontSize={12}
            color="text.secondary"
            sx={{ overflowWrap: "anywhere" }}
          >
            <EmailIcon
              sx={{
                fontSize: 13,
                verticalAlign: "middle",
                mr: 0.5,
              }}
            />
            {p.row.email || "-"}
          </Typography>

          <Typography fontSize={12} color="success.main">
            WhatsApp: {p.row.whatsapp || "-"}
          </Typography>
        </Box>
      ),
    },

    // DEVICE DETAILS
    {
      field: "device",
      headerName: "Device Details",
      width: 200,
      sortable: false,
      valueGetter: (_value, row: any) =>
        `${row.brand || ""} ${row.model || ""}`.trim(),
      renderCell: (p) => (
        <Box py={1} sx={{ whiteSpace: "normal" }}>
          <Typography fontWeight="bold" fontSize={13}>
            {p.row.brand || "-"}
          </Typography>

          <Typography fontSize={12}>
            Model: {p.row.model || "-"}
          </Typography>

          <Typography fontSize={12}>
            Company: {p.row.company || "-"}
          </Typography>

          <Typography
            fontSize={12}
            color="text.secondary"
            sx={{ overflowWrap: "anywhere" }}
          >
            IMEI: {p.row.imei || "-"}
          </Typography>
        </Box>
      ),
    },

    // REPAIR DETAILS
    {
      field: "issue",
      headerName: "Repair Details",
      width: 230,
      renderCell: (p) => (
        <Box py={1} sx={{ whiteSpace: "normal" }}>
          <Typography fontWeight="bold" fontSize={13}>
            {p.row.issue || "-"}
          </Typography>

          <Typography
            fontSize={12}
            color="text.secondary"
            sx={{
              overflowWrap: "anywhere",
              whiteSpace: "normal",
            }}
          >
            Notes: {p.row.notes || "-"}
          </Typography>
        </Box>
      ),
    },

    // PICKUP ADDRESS
    {
      field: "pickup",
      headerName: "Pickup / Address",
      width: 240,
      renderCell: (p) => (
        <Box py={1} sx={{ whiteSpace: "normal" }}>
          <Chip
            size="small"
            color={
              p.row.pickup === "pickup"
                ? "success"
                : "default"
            }
            label={
              p.row.pickup === "walkin"
                ? "Walk-in"
                : "Pickup"
            }
          />

          <Typography
            fontSize={12}
            mt={0.5}
            sx={{
              whiteSpace: "normal",
              overflowWrap: "anywhere",
            }}
          >
            {getCustomerAddress(p.row) ||
              "Address not available"}
          </Typography>
        </Box>
      ),
    },

    // GPS LOCATION
    {
      field: "location",
      headerName: "GPS Location",
      width: 190,
      sortable: false,
      filterable: false,

      renderCell: (p) => {
        const mapUrl = getMapUrl(p.row);

        return (
          <Box
            display="flex"
            flexDirection="column"
            gap={0.5}
            py={1}
          >
            {mapUrl ? (
              <>
                <Button
                  component="a"
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  variant="contained"
                  startIcon={<PlaceIcon />}
                  sx={{
                    textTransform: "none",
                    width: "fit-content",
                  }}
                >
                  View Map
                </Button>

                <Typography fontSize={11}>
                  Lat: {p.row.location.lat}
                </Typography>

                <Typography fontSize={11}>
                  Lng: {p.row.location.lng}
                </Typography>

                <Typography
                  fontSize={11}
                  color="text.secondary"
                >
                  Accuracy:{" "}
                  {p.row.location.accuracy != null
                    ? `${p.row.location.accuracy} m`
                    : "-"}
                </Typography>
              </>
            ) : (
              <Chip
                size="small"
                color="warning"
                label="GPS Not Shared"
              />
            )}
          </Box>
        );
      },
    },

    // WHATSAPP
    {
      field: "whatsappLink",
      headerName: "WhatsApp",
      width: 145,
      sortable: false,
      filterable: false,

      renderCell: (p) => {
        const url = getWhatsAppUrl(p.row);

        return (
          <Button
            component="a"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            disabled={
              !p.row.whatsapp && !p.row.phone
            }
            variant="contained"
            size="small"
            startIcon={<WhatsAppIcon />}
            sx={{
              backgroundColor: "#25D366",
              color: "#fff",
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#1da851",
              },
            }}
          >
            Message
          </Button>
        );
      },
    },

    // REPAIR IMAGES
    {
      field: "images",
      headerName: "Repair Images",
      width: 150,
      sortable: false,
      filterable: false,

      renderCell: (p) => {
        const images: string[] = Array.isArray(
          p.row.images
        )
          ? p.row.images
          : [];

        return (
          <Box display="flex" flexWrap="wrap" gap={0.5}>
            {images.length > 0 ? (
              images.map((url, index) => (
                <Tooltip
                  key={`${url}-${index}`}
                  title={`View Image ${index + 1}`}
                >
                  <IconButton
                    size="small"
                    component="a"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    color="primary"
                  >
                    <ImageIcon />
                  </IconButton>
                </Tooltip>
              ))
            ) : (
              <Typography
                fontSize={12}
                color="text.secondary"
              >
                No Images
              </Typography>
            )}
          </Box>
        );
      },
    },

    // STATUS
    {
      field: "status",
      headerName: "Status",
      width: 185,
      sortable: false,

      renderCell: (p) => (
        <Select
          size="small"
          value={p.value || "received"}
          onChange={(e) =>
            changeStatus(
              p.row,
              e.target.value as string
            )
          }
          sx={{
            fontSize: 12,
            minWidth: 155,
          }}
        >
          {STATUSES.map((s) => (
            <MenuItem key={s} value={s}>
              <Chip
                size="small"
                label={s}
                color={STATUS_COLOR[s]}
              />
            </MenuItem>
          ))}
        </Select>
      ),
    },

    // ESTIMATE
    {
      field: "estimate",
      headerName: "Estimate",
      width: 120,
      valueFormatter: (v: number) =>
        v != null ? inr(v) : "Not Set",
    },

    // ADMIN NOTE
    {
      field: "adminNote",
      headerName: "Admin Note",
      width: 190,
      sortable: false,
      renderCell: (p) => (
        <Typography
          fontSize={12}
          sx={{
            whiteSpace: "normal",
            overflowWrap: "anywhere",
          }}
        >
          {p.row.adminNote || "-"}
        </Typography>
      ),
    },

    // CREATED DATE
    {
      field: "createdAt",
      headerName: "Created",
      width: 175,
      valueFormatter: (v: string) =>
        v ? fmtDate(v) : "-",
    },

    // UPDATED DATE
    {
      field: "updatedAt",
      headerName: "Last Updated",
      width: 175,
      valueFormatter: (v: string) =>
        v ? fmtDate(v) : "-",
    },

    // ACTIONS
    {
      field: "actions",
      headerName: "Actions",
      width: 110,
      sortable: false,
      filterable: false,

      renderCell: (p) => (
        <>
          <Tooltip title="View / Edit">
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
        </>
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
        {/* HEADER */}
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
            Repairs
          </Typography>

          <Box display="flex" gap={1} flexWrap="wrap">
            <select
              className="form-select"
              style={{ width: 190 }}
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
              <option value="">All statuses</option>

              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <SearchData handleSearch={setQ} />
          </Box>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1 }}
        >
          Search by ticket, customer name, phone,
          email, model, IMEI or pincode.
        </Typography>

        {/* REPAIR TABLE */}
        <DataTable
          isLoading={isPending}
          rowData={rows}
          columns={columns}
        />
      </Box>

      {/* DETAILS POPUP */}
      {selected && (
        <Details
          repair={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setSelected(null);
            refetch();
          }}
        />
      )}
    </>
  );
};

export default Repairs;
