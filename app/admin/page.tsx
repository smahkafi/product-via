"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface Product {
  id: number; // Unique id for editing/deleting
  name: string;
  url: string;
}

export default function AdminPage() {
  // ---------------- STATES ----------------
  const [productName, setProductName] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [modalMessage, setModalMessage] = useState<string | null>(null);

  const [editId, setEditId] = useState<number | null>(null); // track editing
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data);
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);


  // ---------------- IMAGE CHANGE ----------------
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      setError("File is too large. Maximum 500KB allowed.");
      setPreview(null);
      return;
    }

    setError(null);
    const imageUrl = URL.createObjectURL(file);
    setPreview(imageUrl);
  }

  // ---------------- UPLOAD / SAVE ----------------
  async function handleUpload() {
    if (!productName.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (editId === null && !fileInputRef.current?.files?.[0]) {
      setError("Please select an image for the new product.");
      return;
    }

    const formData = new FormData();
    formData.append("name", productName);

    if (fileInputRef.current?.files?.[0]) {
      formData.append("file", fileInputRef.current.files[0]);
    }

    const url = editId !== null ? `/api/products/${editId}` : "/api/products";
    const method = editId !== null ? "PUT" : "POST";

    const res = await fetch(url, { method, body: formData });
    const data = await res.json();

    if (res.ok) {
      setModalMessage(editId !== null ? "Product updated!" : "Product added!");
      await fetchProducts(); // refresh list
      resetForm();
    } else {
      setModalMessage("Operation failed: " + data.error);
    }
  }

  // ---------------- DELETE ----------------
  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;

    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchProducts();
    } else {
      alert("Delete failed");
    }
  }

  // ---------------- EDIT ----------------
  function handleEdit(product: Product) {
    setProductName(product.name);
    setPreview(product.url);
    setEditId(product.id);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ---------------- RESET ----------------
  function resetForm() {
    setProductName("");
    setPreview(null);
    setError(null);
    setEditId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ---------------- UI ----------------
  return (
    <div style={{ padding: "40px" }}>
      <h1>Admin Panel</h1>

      {/* -------- PRODUCT FORM -------- */}
      <input
        type="text"
        placeholder="Enter product name"
        value={productName}
        onChange={(e) => setProductName(e.target.value)}
        style={{ display: "block", marginBottom: "10px", padding: "6px", width: "250px" }}
      />

      <input type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} />

      {error && <p style={{ color: "red" }}>{error}</p>}

      {preview && (
        <img
          src={preview}
          alt="preview"
          width={120}
          style={{ display: "block", marginTop: "10px" }}
        />
      )}

      {(preview || productName) && (
        <button
          onClick={handleUpload}
          style={{
            marginTop: "10px",
            padding: "8px 16px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {editId !== null ? "Update Product" : "Add Product"}
        </button>
      )}

      {/* -------- PRODUCT LIST -------- */}
      <h2 style={{ marginTop: "40px" }}>Product List</h2>
      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "20px" }}>
          {products.map((product) => (
            <div
              key={product.id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                borderRadius: "6px",
                textAlign: "center",
              }}
            >
              <img
                src={product.url}
                alt={product.name}
                width={100}
                style={{ marginBottom: "8px" }}
              />
              <p>{product.name}</p>
              <div style={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                <button
                  onClick={() => handleEdit(product)}
                  style={{
                    padding: "4px 8px",
                    backgroundColor: "#2196F3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(product.id, product.name)}
                  style={{
                    padding: "4px 8px",
                    backgroundColor: "#f44336",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* -------- MODAL -------- */}
      {modalMessage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "20px",
              borderRadius: "8px",
              textAlign: "center",
              minWidth: "250px",
            }}
          >
            <p>{modalMessage}</p>
            <button
              type="button"
              onClick={() => setModalMessage(null)}
              style={{
                marginTop: "10px",
                padding: "8px 16px",
                backgroundColor: "#4CAF50",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
