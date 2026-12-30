"use client";

import { useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";
import type { GalleryImage } from "@/content/gallery";

interface PhotoGridProps {
  images: GalleryImage[];
  /** Si se indican, se muestran como filtros. */
  categories?: string[];
  layout: "versetzt" | "drei";
}

export default function PhotoGrid({ images, categories, layout }: PhotoGridProps) {
  const [category, setCategory] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const visible = category ? images.filter((image) => image.category === category) : images;

  return (
    <>
      {categories && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Fotos filtern">
          {[null, ...categories].map((name) => (
            <button
              key={name ?? "alle"}
              type="button"
              className="filter"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name ?? "Alle"}
            </button>
          ))}
        </div>
      )}

      <div className={`baustellen baustellen-${layout}`}>
        {visible.map((image, index) => (
          <figure key={image.id}>
            <button
              type="button"
              className="fototaste"
              aria-label={`Foto vergrößern: ${image.alt}`}
              onClick={() => setOpenIndex(index)}
            >
              <Image
                className="foto"
                src={image.src}
                alt=""
                width={1200}
                height={900}
                sizes={
                  layout === "drei"
                    ? "(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
                    : "(min-width: 48rem) 58vw, 100vw"
                }
              />
            </button>
            <figcaption className="klein leise">{image.alt}</figcaption>
          </figure>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          photos={visible}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
