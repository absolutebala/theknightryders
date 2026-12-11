"use client";

import { useEffect } from "react";

/** Full-screen photo viewer showing the original image. Click outside, press Esc, or use the arrows. */
export default function Lightbox({
  images,
  index,
  onChange,
}: {
  images: string[];
  index: number | null;
  onChange: (next: number | null) => void;
}) {
  const open = index !== null && images[index] !== undefined;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      else if (e.key === "ArrowRight") onChange(((index as number) + 1) % images.length);
      else if (e.key === "ArrowLeft") onChange(((index as number) - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, index, images.length, onChange]);

  if (!open) return null;
  const i = index as number;
  const btn: React.CSSProperties = {
    position: "absolute",
    background: "rgba(255,255,255,.15)",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: 44,
    height: 44,
    fontSize: 22,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => onChange(null)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        background: "rgba(3,8,28,.94)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[i]}
        alt=""
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 6 }}
      />
      <button type="button" aria-label="Close" onClick={() => onChange(null)} style={{ ...btn, top: 16, right: 16 }}>
        &times;
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              onChange((i - 1 + images.length) % images.length);
            }}
            style={{ ...btn, left: 16, top: "50%", transform: "translateY(-50%)" }}
          >
            &#8249;
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              onChange((i + 1) % images.length);
            }}
            style={{ ...btn, right: 16, top: "50%", transform: "translateY(-50%)" }}
          >
            &#8250;
          </button>
          <div style={{ position: "absolute", bottom: 16, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,.7)", fontSize: 13 }}>
            {i + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}
