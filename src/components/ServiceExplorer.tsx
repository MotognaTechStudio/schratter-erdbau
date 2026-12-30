"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { serviceGroups } from "@/content/services";

const all = serviceGroups.flatMap((group) => group.services);

/** Lista de servicios; la foto grande cambia con el que se señala. */
export default function ServiceExplorer() {
  const [active, setActive] = useState(all[0].id);
  const section = useRef<HTMLElement>(null);

  // Sin ratón, la foto queda fija y cambia según el servicio que pasa por el centro
  useEffect(() => {
    if (window.matchMedia("(min-width: 60rem)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (entry) setActive((entry.target as HTMLElement).dataset.id!);
      },
      { rootMargin: "-60% 0px -35% 0px" }
    );
    section.current?.querySelectorAll("a[data-id]").forEach((a) => observer.observe(a));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="erkunder" aria-label="Leistungen">
      <div className="erkunder-bild" aria-hidden="true">
        {all.map((service) => (
          <Image
            key={service.id}
            src={service.image}
            alt=""
            fill
            sizes="(min-width: 60rem) 50vw, 100vw"
            data-active={service.id === active}
          />
        ))}
      </div>
      <div className="erkunder-listen">
        {serviceGroups.map((group) => (
          <div key={group.id}>
            <h2>{group.title}</h2>
            <ul>
              {group.services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/leistungen#${service.id}`}
                    data-id={service.id}
                    data-active={service.id === active}
                    onPointerEnter={() => setActive(service.id)}
                    onFocus={() => setActive(service.id)}
                  >
                    <span>{service.title}</span>
                    <small>{service.short}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
