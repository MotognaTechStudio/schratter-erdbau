"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface Photo {
  src: string;
  alt: string;
}

interface LightboxProps {
  photos: Photo[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** Visor a pantalla completa. <dialog> aporta el foco atrapado y la tecla Escape. */
export default function Lightbox({ photos, index, onIndexChange, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  const many = photos.length > 1;
  const step = (by: number) =>
    onIndexChange((index + by + photos.length) % photos.length);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
      // Al desmontarse, el navegador no devuelve el foco por sí solo.
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label="Foto vergrößert"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex justify-end p-2">
          <button type="button" className="lightbox-taste" aria-label="Schließen" onClick={onClose}>
            <X className="size-7" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
        </div>
        <div className="flex min-h-16 items-center justify-center gap-4 p-2">
          {many && (
            <button type="button" className="lightbox-taste" aria-label="Vorheriges Foto" onClick={() => step(-1)}>
              <ChevronLeft className="size-7" />
            </button>
          )}
          <p className="text-center" aria-live="polite">
            {photo.alt}
            {many && ` (${index + 1} von ${photos.length})`}
          </p>
          {many && (
            <button type="button" className="lightbox-taste" aria-label="Nächstes Foto" onClick={() => step(1)}>
              <ChevronRight className="size-7" />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
