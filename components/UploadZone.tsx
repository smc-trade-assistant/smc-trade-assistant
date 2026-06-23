"use client";

import { useCallback, useRef, useState } from "react";

export interface PreparedImage {
  id: string;
  name: string;
  media_type: string;
  data: string; // base64, no prefix
  previewUrl: string;
}

const ACCEPTED = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_IMAGES = 4;

function fileToPrepared(file: File): Promise<PreparedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const result = reader.result as string; // data:<mime>;base64,<data>
      const base64 = result.split(",")[1] ?? "";
      resolve({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        name: file.name,
        media_type: file.type,
        data: base64,
        previewUrl: result,
      });
    };
    reader.readAsDataURL(file);
  });
}

export default function UploadZone({
  images,
  setImages,
  disabled,
}: {
  images: PreparedImage[];
  setImages: React.Dispatch<React.SetStateAction<PreparedImage[]>>;
  disabled?: boolean;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList) return;
      setError(null);
      const incoming = Array.from(fileList).filter((f) =>
        ACCEPTED.includes(f.type),
      );
      if (incoming.length === 0) {
        setError("Please drop PNG, JPEG, GIF, or WebP images.");
        return;
      }
      const prepared = await Promise.all(incoming.map(fileToPrepared));
      setImages((prev) => {
        const next = [...prev, ...prepared].slice(0, MAX_IMAGES);
        if (prev.length + prepared.length > MAX_IMAGES) {
          setError(`Max ${MAX_IMAGES} charts — extra files were ignored.`);
        }
        return next;
      });
    },
    [setImages],
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        className={[
          "cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-colors",
          dragOver
            ? "border-accent bg-accent/5"
            : "border-border bg-panel hover:border-accent/60",
          disabled ? "pointer-events-none opacity-50" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        <div className="text-4xl mb-3">📈</div>
        <p className="text-gray-200 font-semibold">
          Drag &amp; drop chart screenshots
        </p>
        <p className="text-muted text-sm mt-1">
          or click to browse — up to {MAX_IMAGES} charts (e.g. NQ + ES for SMT)
        </p>
      </div>

      {error && <p className="mt-2 text-bear text-xs">{error}</p>}

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative rounded-lg overflow-hidden border border-border bg-panel-2 group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.previewUrl}
                alt={img.name}
                className="w-full h-24 object-cover"
              />
              {!disabled && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setImages((prev) => prev.filter((p) => p.id !== img.id));
                  }}
                  className="absolute top-1 right-1 bg-black/70 text-white rounded-full w-6 h-6 text-sm leading-none opacity-0 group-hover:opacity-100 transition"
                  aria-label={`Remove ${img.name}`}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
