
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";
import { apiPostForm } from "@/utils/endpoints/common";
import { API_BANNERS } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;

export default function Add({ onClose, onSaved }: any) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [position, setPosition] = useState("Home");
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

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const f = e.target.files?.[0];
    e.target.value = "";

    if (!f) return;

    if (!OK_TYPE.test(f.type)) {
      return setError("Only JPG, PNG or WebP images are allowed.");
    }

    if (f.size > MAX_BYTES) {
      return setError("Image must be under 3 MB.");
    }

    setFile(f);
    setImageUrl("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      return setError("Enter banner title.");
    }

    if (!file && !imageUrl.trim() && !videoUrl.trim()) {
      return setError("Upload an image or enter an image/video URL.");
    }

    const fd = new FormData();

    fd.append("title", title.trim());
    fd.append("description", description.trim());
    fd.append("image_url", imageUrl.trim());
    fd.append("video_url", videoUrl.trim());
    fd.append("button_text", buttonText.trim());
    fd.append("button_url", buttonUrl.trim());
    fd.append("position", position);

    if (file) fd.append("image", file);

    setBusy(true);

    try {
      const res = await apiPostForm(API_BANNERS, fd);

      if (res) {
        ShowToast("Banner added successfully", "success");
        onSaved();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show onHide={onClose} centered size="lg">
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>Add banner</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Banner title</label>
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
              Upload image (optional, max 3 MB)
            </label>
            <input
              type="file"
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={pick}
            />
          </div>

          {preview && (
            <div className="mb-3">
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: "100%",
                  maxHeight: 180,
                  objectFit: "cover",
                  borderRadius: 8,
                }}
              />
              <button
                type="button"
                className="btn btn-sm btn-light mt-2"
                onClick={() => setFile(null)}
              >
                Remove image
              </button>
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
              <option value="Contact">Repair</option>
              <option value="About">About</option>
              <option value="Products">Products</option>
              <option value="Contact">Contact</option>
            </select>
          </div>

          {error && (
            <div className="alert alert-danger py-2">{error}</div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="btn btn-light"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="btn btn-primary"
            disabled={busy}
          >
            {busy ? "Saving..." : "Add banner"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
