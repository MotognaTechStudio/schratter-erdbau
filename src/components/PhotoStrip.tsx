"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import type { GalleryImage } from "@/content/gallery";

/** Cinta de fotos de borde a borde: se desliza con el dedo, el ratón o los botones. */
export default function PhotoStrip({ title, images }: { title: string; images: GalleryImage[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const move = (direction: 1 | -1) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <>
      <div className="rahmen flex items-end justify-between gap-6">
        <h2>{title}</h2>
        <div className="flex gap-2">
          <button type="button" className="band-taste" aria-label="Vorherige Fotos" onClick={() => move(-1)}>
            <ChevronLeft className="size-6" />
          </button>
          <button type="button" className="band-taste" aria-label="Weitere Fotos" onClick={() => move(1)}>
            <ChevronRight className="size-6" />
          </button>
        </div>
      </div>
      <ul className="band" ref={track}>
        {images.map((image, index) => (
          <li key={image.id}>
            <button
              type="button"
              className="fototaste"
              aria-label={`Foto vergrößern: ${image.alt}`}
              onClick={() => setOpen(index)}
            >
              <Image className="foto" src={image.src} alt="" width={960} height={720} sizes="(min-width: 48rem) 40vw, 82vw" />
            </button>
            <p className="klein leise">{image.alt}</p>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Lightbox photos={images} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
