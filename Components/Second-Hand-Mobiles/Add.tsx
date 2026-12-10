
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";
import {
  apiPostForm,
  apiPatchForm,
} from "@/utils/endpoints/common";
import { API_SECOND_HAND } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_FILES = 5;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;

export default function Add({ onClose, onSaved, editData }: any) {
  const [name, setName] = useState(editData?.name || "");
  const [brand, setBrand] = useState(editData?.brand || "");
  const [condition, setCondition] = useState(editData?.condition || "Good");
  const [storage, setStorage] = useState(editData?.storage || "");
  const [ram, setRam] = useState(editData?.ram || "");
  const [colour, setColour] = useState(editData?.colour || "");
  const [price, setPrice] = useState(String(editData?.price ?? ""));
  const [originalPrice, setOriginalPrice] = useState(
    String(editData?.original_price ?? "")
  );
  const [description, setDescription] = useState(
    editData?.description || ""
  );
  const [isNew, setIsNew] = useState(
    editData?.is_new_arrival ?? true
  );

  const [files, setFiles] = useState<File[]>([]);
  const [oldImages, setOldImages] = useState<string[]>(
    editData?.images || []
  );

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");

    const picked = Array.from(e.target.files || []);
    e.target.value = "";

    for (const file of picked) {
      if (!OK_TYPE.test(file.type)) {
        setError("Only JPG, PNG or WebP images are allowed.");
        return;
      }

      if (file.size > MAX_BYTES) {
        setError("Each image must be under 3 MB.");
        return;
      }
    }

    if (oldImages.length + files.length + picked.length > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} images allowed.`);
      return;
    }

    setFiles((prev) => [...prev, ...picked]);
  };

  const removeOldImage = (index: number) => {
    setOldImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      return setError("Enter phone name.");
    }

    if (
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return setError("Enter a valid price.");
    }

    if (oldImages.length + files.length === 0) {
      return setError("Upload at least one image.");
    }

    const fd = new FormData();

    fd.append("name", name.trim());
    fd.append("brand", brand.trim());
    fd.append("condition", condition);
    fd.append("storage", storage.trim());
    fd.append("ram", ram.trim());
    fd.append("colour", colour.trim());
    fd.append("price", price);
    fd.append("original_price", originalPrice || "0");
    fd.append("description", description.trim());
    fd.append("is_new_arrival", String(isNew));

    // Backend must retain these images during editing.
    fd.append("existing_images", JSON.stringify(oldImages));

    files.forEach((file) => {
      fd.append("images", file);
    });

    setBusy(true);

    try {
      const res = editData
        ? await apiPatchForm(
            `${API_SECOND_HAND}/${editData._id}`,
            fd
          )
        : await apiPostForm(API_SECOND_HAND, fd);

      if (res) {
        ShowToast(
          editData
            ? "Phone updated successfully"
            : "Phone added successfully",
          "success"
        );

        onSaved();
      } else {
        setError("Unable to save phone. Please try again.");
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
            {editData
              ? "Edit second-hand mobile"
              : "Add second-hand mobile"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* Phone name and brand */}
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Phone name</label>
              <input
                className="form-control"
                placeholder="Redmi Note 12"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Brand</label>
              <input
                className="form-control"
                placeholder="Redmi"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
          </div>

          {/* Condition, storage, RAM and colour */}
          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <label className="form-label">Condition</label>
              <select
                className="form-select"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                <option>Like New</option>
                <option>Good</option>
                <option>Fair</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Storage</label>
              <input
                className="form-control"
                placeholder="128 GB"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">RAM</label>
              <input
                className="form-control"
                placeholder="6 GB"
                value={ram}
                onChange={(e) => setRam(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Colour</label>
              <input
                className="form-control"
                placeholder="Blue"
                value={colour}
                onChange={(e) => setColour(e.target.value)}
              />
            </div>
          </div>

          {/* Prices */}
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Price (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">
                Original price (₹, optional)
              </label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Light scratches on the back. Comes with charger."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Image upload */}
          <div className="mb-3">
            <label className="form-label">
              Images (max 5, 3 MB each)
            </label>

            <input
              type="file"
              multiple
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={pick}
            />
          </div>

          {/* Existing images */}
          {oldImages.length > 0 && (
            <div className="mb-3">
              <label className="form-label">Existing images</label>

              <div className="d-flex flex-wrap gap-2">
                {oldImages.map((src, i) => (
                  <div
                    key={`${src}-${i}`}
                    style={{ position: "relative" }}
                  >
                    <img
                      src={src}
                      alt={`Existing image ${i + 1}`}
                      style={{
                        width: 110,
                        height: 110,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />

                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      style={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                      }}
                      onClick={() => removeOldImage(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New image previews */}
          {previews.length > 0 && (
            <div className="mb-3">
              <label className="form-label">New images</label>

              <div className="d-flex flex-wrap gap-2">
                {previews.map((src, i) => (
                  <div
                    key={src}
                    style={{ position: "relative" }}
                  >
                    <img
                      src={src}
                      alt={`New image ${i + 1}`}
                      style={{
                        width: 110,
                        height: 110,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />

                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      style={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                      }}
                      onClick={() => removeFile(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New arrival */}
          <div className="form-check mb-3">
            <input
              id="isNew"
              type="checkbox"
              className="form-check-input"
              checked={isNew}
              onChange={(e) => setIsNew(e.target.checked)}
            />

            <label
              htmlFor="isNew"
              className="form-check-label"
            >
              Show "New Arrival" badge
            </label>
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
              ? "Update phone"
              : "Add phone"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
