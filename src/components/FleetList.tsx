"use client";

import { useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";
import type { FleetItem } from "@/content/fleet";

export default function FleetList({ items }: { items: FleetItem[] }) {
  const [open, setOpen] = useState<{ item: FleetItem; index: number } | null>(null);

  return (
    <>
      <ul className="zeilen">
        {items.map((item) => (
          <li key={item.id} className="maschine">
            <button
              type="button"
              className="fototaste"
              aria-label={`Foto vergrößern: ${item.name}`}
              onClick={() => setOpen({ item, index: 0 })}
            >
              <Image className="foto" src={item.images[0]} alt="" width={400} height={300} sizes="9rem" />
            </button>
            <div>
              <h3>{item.name}</h3>
              <p className="klein leise">{item.use}</p>
            </div>
            {item.value && <p className="wert">{item.value}</p>}
          </li>
        ))}
      </ul>

      {open && (
        <Lightbox
          photos={open.item.images.map((src) => ({ src, alt: open.item.name }))}
          index={open.index}
          onIndexChange={(index) => setOpen({ ...open, index })}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
