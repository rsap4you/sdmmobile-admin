
"use client";

import * as React from "react";
import {
  DataGrid,
  type GridColDef,
} from "@mui/x-data-grid";
import { Paper } from "@mui/material";

interface DataTableProps {
  isLoading?: boolean;
  rowData?: any[];
  columns: GridColDef[];
  height?: number | string;
}

export default function DataTable({
  isLoading = false,
  rowData = [],
  columns,
  height = 640,
}: DataTableProps) {
  return (
    <Paper
      elevation={2}
      sx={{
        height,
        width: "100%",
        overflow: "hidden",
        borderRadius: "10px",
        border: "1px solid #e5e7eb",
      }}
    >
      <DataGrid
        rows={rowData}
        columns={columns}
        getRowId={(r: any) => r._id ?? r.id}
        loading={isLoading}

        disableRowSelectionOnClick

        pageSizeOptions={[10, 25, 50, 100]}

        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
              page: 0,
            },
          },
        }}

        // Automatically adjust row height
        getRowHeight={() => "auto"}

        // Header height
        columnHeaderHeight={55}

        // Allow horizontal scrolling
        sx={{
          border: 0,

          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#eeeeee",
            borderBottom: "2px solid #dddddd",
          },

          "& .MuiDataGrid-columnHeader": {
            backgroundColor: "#eeeeee",
            color: "#263238",
            fontWeight: 700,
            fontSize: "13px",
          },

          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 700,
            whiteSpace: "normal",
            lineHeight: "18px",
          },

          // Cell styling
          "& .MuiDataGrid-cell": {
            display: "flex",
            alignItems: "center",
            whiteSpace: "normal",
            lineHeight: "1.5",
            fontSize: "13px",
            padding: "10px 12px",
            borderBottom: "1px solid #e5e7eb",
            overflow: "visible",
            outline: "none !important",
          },

          // Row height and wrapping
          "& .MuiDataGrid-row": {
            minHeight: "75px !important",
            maxHeight: "none !important",
          },

          "& .MuiDataGrid-cellContent": {
            whiteSpace: "normal",
            overflowWrap: "anywhere",
          },

          // Alternating row colors
          "& .MuiDataGrid-row:nth-of-type(even)": {
            backgroundColor: "#fafafa",
          },

          "& .MuiDataGrid-row:hover": {
            backgroundColor: "#f1f5f9",
          },

          // Footer
          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid #e5e7eb",
            minHeight: "55px",
          },

          // Scrollbar
          "& .MuiDataGrid-scrollbar": {
            scrollbarWidth: "thin",
          },

          // Loading overlay
          "& .MuiDataGrid-overlay": {
            backgroundColor: "rgba(255,255,255,0.7)",
          },
        }}
      />
    </Paper>
  );
}
