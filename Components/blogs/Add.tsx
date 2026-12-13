"use client";
import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";
import { apiPostForm, apiPatchForm } from "@/utils/endpoints/common";
import { API_BLOGS } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;
const NEEDS_THUMB = /instagram\.com|facebook\.com|fb\.watch/i;

export default function Add({ onClose, onSaved, editData }: any) {
  const [title, setTitle] = useState(editData?.title || "");
  const [url, setUrl] = useState(editData?.url || "");
  const [description, setDescription] = useState(editData?.description || "");
  const [active, setActive] = useState(editData?.isActive ?? true);
  const [thumb, setThumb] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Instagram / Facebook link with no thumbnail yet
  const showThumbHint =
    NEEDS_THUMB.test(url) && !thumb && !editData?.thumbnail;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Enter blog title.");

    if (!/^https?:\/\//i.test(url.trim())) {
      return setError("Paste a valid link (starting with https://).");
    }

    if (thumb && (!OK_TYPE.test(thumb.type) || thumb.size > MAX_BYTES)) {
      return setError("Thumbnail must be JPG/PNG/WebP under 3 MB.");
    }

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("url", url.trim());
    fd.append("description", description.trim());
    fd.append("isActive", String(active));
    if (thumb) fd.append("thumbnail", thumb);

    setBusy(true);

    try {
      const res = editData
        ? await apiPatchForm(`${API_BLOGS}/${editData._id}`, fd)
        : await apiPostForm(API_BLOGS, fd);

      if (res) {
        ShowToast(editData ? "Blog updated" : "Blog added", "success");
        onSaved();
      } else {
        setError("Unable to save blog.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} centered scrollable>
      <form
        onSubmit={submit}
        style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
      >
        <Modal.Header closeButton>
          <Modal.Title>{editData ? "Edit blog" : "Add blog"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Video / post link</label>
            <input
              className="form-control"
              value={url}
              placeholder="YouTube, Instagram or Facebook link"
              onChange={(e) => setUrl(e.target.value)}
              required
            />
            <small className="text-muted">
              Link must be public, or it won't play on the website.
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Current thumbnail (edit mode) */}
          {editData?.thumbnail && !thumb && (
            <div className="mb-3">
              <label className="form-label d-block">Current thumbnail</label>
              <img
                src={editData.thumbnail}
                alt="Current thumbnail"
                style={{
                  width: 140,
                  height: 80,
                  objectFit: "cover",
                  borderRadius: 8,
                }}
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">
              {editData
                ? "Change thumbnail (optional)"
                : "Thumbnail (optional, YouTube gets one automatically)"}
            </label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setThumb(e.target.files?.[0] || null)}
            />

            {/* Hint for Instagram / Facebook links */}
            {showThumbHint && (
              <small className="text-muted d-block mt-1">
                Instagram/Facebook: we will try to fetch the thumbnail
                automatically. If it doesn't show on the website, upload one
                here.
              </small>
            )}
          </div>

          <div className="form-check">
            <input
              id="active"
              type="checkbox"
              className="form-check-input"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            <label htmlFor="active" className="form-check-label">
              Show on website
            </label>
          </div>

          {error && <div className="alert alert-danger py-2 mt-3">{error}</div>}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-light"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : editData ? "Update blog" : "Add blog"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}