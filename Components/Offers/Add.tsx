
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";

import {
  apiPostForm,
  apiPatchForm,
} from "@/utils/endpoints/common";

import { API_OFFERS } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;

export default function Add({ onClose, onSaved, editData }: any) {
  const [title, setTitle] = useState(editData?.title || "");
  const [description, setDescription] = useState(
    editData?.description || ""
  );
  const [discount, setDiscount] = useState(
    editData?.discount || ""
  );
  const [imageUrl, setImageUrl] = useState(
    editData?.image_url || ""
  );
  const [videoUrl, setVideoUrl] = useState(
    editData?.video_url || ""
  );

  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file]
  );

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");

    const selected = e.target.files?.[0] || null;
    e.target.value = "";

    if (!selected) return;

    if (!OK_TYPE.test(selected.type)) {
      setError("Only JPG, PNG or WebP images are allowed.");
      return;
    }

    if (selected.size > MAX_BYTES) {
      setError("Image must be under 3 MB.");
      return;
    }

    setFile(selected);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Enter offer title.");
      return;
    }

    if (!file && !imageUrl.trim() && !videoUrl.trim()) {
      setError("Upload an image or enter an image/video URL.");
      return;
    }

    const fd = new FormData();

    fd.append("title", title.trim());
    fd.append("description", description.trim());
    fd.append("discount", discount.trim());
    fd.append("image_url", imageUrl.trim());
    fd.append("video_url", videoUrl.trim());

    if (file) {
      fd.append("image", file);
    }

    setBusy(true);

    try {
      const res = editData
        ? await apiPatchForm(
            `${API_OFFERS}/${editData._id}`,
            fd
          )
        : await apiPostForm(API_OFFERS, fd);

      if (res) {
        ShowToast(
          editData
            ? "Offer updated successfully"
            : "Offer added successfully",
          "success"
        );

        onSaved();
      } else {
        setError("Unable to save offer. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} centered size="lg">
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editData ? "Edit Offer" : "Add New Offer"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Offer Title</label>
            <input
              className="form-control"
              placeholder="Aaj ka Dhamaka"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              Description
            </label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Enter offer details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              Discount
            </label>
            <input
              className="form-control"
              placeholder="Flat 10% OFF / ₹500 OFF / FREE Combo"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
            <small className="text-muted">
              Example: Flat 10% OFF, ₹500 OFF, FREE Combo
            </small>
          </div>

          <div className="mb-3">
            <label className="form-label">
              Image URL (optional)
            </label>
            <input
              className="form-control"
              placeholder="https://example.com/offer.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              Upload Image (max 3 MB)
            </label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={pickImage}
            />
          </div>

          {editData?.image_url && !file && (
            <div className="mb-3">
              <label className="form-label">
                Current Image
              </label>
              <div>
                <img
                  src={editData.image_url}
                  alt="Current offer"
                  style={{
                    width: 150,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
              </div>
            </div>
          )}

          {preview && (
            <div className="mb-3">
              <label className="form-label">
                New Image Preview
              </label>
              <div>
                <img
                  src={preview}
                  alt="Offer preview"
                  style={{
                    width: 150,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
              </div>
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">
              Video URL (optional)
            </label>
            <input
              className="form-control"
              placeholder="https://youtube.com/..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2">
              {error}
            </div>
          )}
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

          <button
            type="submit"
            className="btn btn-primary"
            disabled={busy}
          >
            {busy
              ? "Saving..."
              : editData
              ? "Update Offer"
              : "Add Offer"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
