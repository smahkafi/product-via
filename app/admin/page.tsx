"use client"
import { useState } from "react"
import Image from "next/image";

export default function AdminPage() {
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [modalMessage, setModalMessage] = useState<string | null>(null);



    function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 500 * 1024) {
            setError("File is too large. Maximum 500KB allowed.")
            setPreview(null);
            return
        } else {
            setError(null)
        }

        const imageUrl = URL.createObjectURL(file)
        setPreview(imageUrl)
    }
// function handleUpload() {
//   if (!preview) return; // safety check

//   // Upload simulation (frontend)
//   alert("Image uploaded: " + preview);
    // }
    
    async function handleUpload() {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;

  if (!input?.files?.[0]) return;

  const formData = new FormData();
  formData.append("file", input.files[0]);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (res.ok) {
    setModalMessage("Upload successful!");
  } else {
    setModalMessage("Upload failed: " + data.error);
  }
}



    return (
        <div>
            <h1>Admin Panel</h1>

            <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
            />
            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {preview && (
            <img src={preview} alt="preview" width={120} />
            )}


            {preview && (
                <button
                    onClick={handleUpload}
                    style={{
                        display: "block",
                        marginTop: "10px",
                        padding: "8px 16px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                    }}
                >
                    Upload
                </button>
            )}
        </div>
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

    )
}