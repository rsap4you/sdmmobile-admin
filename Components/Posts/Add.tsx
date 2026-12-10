
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";
import {
  apiPostForm,
  apiPatchForm,
} from "@/utils/endpoints/common";
import { API_BANNERS } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;

type Banner = {
  _id: string;
  title?: string;
  description?: string;
  image_url?: string;
  image?: string;
  video_url?: string;
  button_text?: string;
  button_url?: string;
  position?: string;
  isActive?: boolean;
};

type Props = {
  onClose: () => void;
  onSaved: () => void;
  initialData?: Banner | null;
};

export default function Add({
  onClose,
  onSaved,
  initialData = null,
}: Props) {
  const isEdit = Boolean(initialData?._id);

  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [imageUrl, setImageUrl] = useState(
    initialData?.image_url || initialData?.image || ""
  );
  const [videoUrl, setVideoUrl] = useState(
    initialData?.video_url || ""
  );
  const [buttonText, setButtonText] = useState(
    initialData?.button_text || ""
  );
  const [buttonUrl, setButtonUrl] = useState(
    initialData?.button_url || ""
  );
  const [position, setPosition] = useState(
    initialData?.position || "Home"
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

  const currentImage = preview || imageUrl;

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");

    const f = e.target.files?.[0];
    e.target.value = "";

    if (!f) return;

    if (!OK_TYPE.test(f.type)) {
      setError("Only JPG, PNG or WebP images are allowed.");
      return;
    }

    if (f.size > MAX_BYTES) {
      setError("Image must be under 3 MB.");
      return;
    }

    setFile(f);
    setImageUrl("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Enter banner title.");
      return;
    }

    if (!file && !imageUrl.trim() && !videoUrl.trim()) {
      setError("Upload an image or enter an image/video URL.");
      return;
    }

    const fd = new FormData();

    fd.append("title", title.trim());
    fd.append("description", description.trim());
    fd.append("image_url", imageUrl.trim());
    fd.append("video_url", videoUrl.trim());
    fd.append("button_text", buttonText.trim());
    fd.append("button_url", buttonUrl.trim());
    fd.append("position", position);

    if (file) {
      fd.append("image", file);
    }

    setBusy(true);

    try {
      const res = isEdit
        ? await apiPatchForm(
            `${API_BANNERS}/${initialData!._id}`,
            fd
          )
        : await apiPostForm(API_BANNERS, fd);

      if (res) {
        ShowToast(
          isEdit
            ? "Banner updated successfully"
            : "Banner added successfully",
          "success"
        );

        onSaved();
      } else {
        setError("Unable to save banner. Please try again.");
      }
    } catch (err: any) {
      console.error("Banner save error:", err);
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} centered size="lg">
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {isEdit ? "Edit banner" : "Add banner"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Banner title *</label>
            <input
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://example.com/banner.jpg"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (e.target.value) setFile(null);
              }}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">
              {isEdit ? "Replace image" : "Upload image"} (Max 3 MB)
            </label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={pick}
            />
          </div>

          {currentImage && (
            <div className="mb-3">
              <label className="form-label">Image preview</label>

              <img
                src={currentImage}
                alt="Banner preview"
                onError={() => setError("Unable to load image preview.")}
                style={{
                  width: "100%",
                  maxHeight: 220,
                  objectFit: "contain",
                  background: "#f5f5f5",
                  borderRadius: 8,
                  padding: 5,
                }}
              />

              {file && (
                <button
                  type="button"
                  className="btn btn-sm btn-light mt-2"
                  onClick={() => setFile(null)}
                >
                  Remove new image
                </button>
              )}
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">Video URL</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://example.com/video.mp4"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Button text</label>
              <input
                className="form-control"
                placeholder="Shop Now"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Button URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://example.com"
                value={buttonUrl}
                onChange={(e) => setButtonUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Position</label>
            <select
              className="form-select"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            >
              <option value="Home">Home</option>
              <option value="Repair">Repair</option>
              <option value="About">About</option>
              <option value="Products">Products</option>
              <option value="Contact">Contact</option>
            </select>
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
              : isEdit
              ? "Update banner"
              : "Add banner"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
