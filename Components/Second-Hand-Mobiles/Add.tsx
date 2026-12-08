"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import ShowToast from "../Common/ShowToast";
import { apiPostForm } from "@/utils/endpoints/common";
import { API_SECOND_HAND } from "@/utils/api/APIConstant";

const MAX_BYTES = 3 * 1024 * 1024;
const MAX_FILES = 5;
const OK_TYPE = /^image\/(jpeg|png|webp)$/;

export default function Add({ onClose, onSaved }: any) {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("Good");
  const [storage, setStorage] = useState("");
  const [ram, setRam] = useState("");
  const [colour, setColour] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [description, setDescription] = useState("");
  const [isNew, setIsNew] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const previews = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files]
  );

  useEffect(() => {
    return () => previews.forEach((u) => URL.revokeObjectURL(u));
  }, [previews]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const picked = Array.from(e.target.files || []);
    e.target.value = "";

    for (const f of picked) {
      if (!OK_TYPE.test(f.type)) {
        return setError("Only JPG, PNG or WebP images are allowed.");
      }
      if (f.size > MAX_BYTES) {
        return setError("Each image must be under 3 MB.");
      }
    }

    if (files.length + picked.length > MAX_FILES) {
      return setError(`Maximum ${MAX_FILES} images allowed.`);
    }

    setFiles([...files, ...picked]);
  };

  const removeFile = (i: number) =>
    setFiles(files.filter((_, idx) => idx !== i));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Enter phone name.");
    if (!price || Number(price) < 0) return setError("Enter a valid price.");
    if (!files.length) return setError("Upload at least one image.");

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
    files.forEach((f) => fd.append("images", f));

    setBusy(true);
    try {
      const res = await apiPostForm(API_SECOND_HAND, fd);
      if (res) {
        ShowToast("Phone added successfully", "success");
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
          <Modal.Title>Add second-hand mobile</Modal.Title>
        </Modal.Header>

        <Modal.Body>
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

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label">Price (₹)</label>
              <input
                type="number"
                min={0}
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Original price (₹, optional)</label>
              <input
                type="number"
                min={0}
                className="form-control"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
              />
            </div>
          </div>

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

          <div className="mb-3">
            <label className="form-label">
              Images (max {MAX_FILES}, 3 MB each, first one is the cover)
            </label>
            <input
              type="file"
              multiple
              className="form-control"
              accept="image/jpeg,image/png,image/webp"
              onChange={pick}
            />
          </div>

          {previews.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {previews.map((src, i) => (
                <div key={src} style={{ position: "relative" }}>
                  <img
                    src={src}
                    alt={`Preview ${i + 1}`}
                    style={{
                      width: 110,
                      height: 110,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    style={{ position: "absolute", top: 2, right: 2 }}
                    onClick={() => removeFile(i)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="form-check mb-3">
            <input
              id="isNew"
              type="checkbox"
              className="form-check-input"
              checked={isNew}
              onChange={(e) => setIsNew(e.target.checked)}
            />
            <label htmlFor="isNew" className="form-check-label">
              Show "New Arrival" badge
            </label>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving..." : "Add phone"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}