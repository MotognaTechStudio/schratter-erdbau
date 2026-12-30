"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Lightbox from "@/components/Lightbox";
import { mailHref, phoneHref } from "@/content/company";
import { fleetItems, modelMachines } from "@/content/fleet";
import type { Picker } from "@/three/picker";

const machines = modelMachines.map((entry) => ({
  ...entry,
  item: fleetItems.find((item) => item.id === entry.id)!,
}));

/** Selector de maquinaria en 3D. Sin WebGL muestra la foto de cada máquina. */
export default function MachinePicker({ start = "kettenbagger" }: { start?: string }) {
  const [active, setActive] = useState(() => Math.max(0, machines.findIndex((m) => m.id === start)));
  const [state, setState] = useState<"laden" | "bereit" | "ohne">("laden");
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const picker = useRef<Picker | null>(null);
  const activeRef = useRef(active);
  const reduced = useRef(false);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let cancelled = false;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const loader = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        try {
          const { createPicker } = await import("@/three/picker");
          if (cancelled || !canvas.current) return;
          picker.current = createPicker(canvas.current, setBusy);
          picker.current.select(machines[activeRef.current].model, !reduced.current);
          setState("bereit");
        } catch {
          if (!cancelled) setState("ohne");
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    loader.observe(el);

    return () => {
      cancelled = true;
      loader.disconnect();
      picker.current?.dispose();
      picker.current = null;
    };
  }, []);

  // En pantallas estrechas la lista se desplaza: la elegida queda a la vista
  useEffect(() => {
    const el = list.current;
    const button = el?.children[active] as HTMLElement | undefined;
    if (!el || !button) return;
    const offset = button.getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollBy({ left: offset - (el.clientWidth - button.offsetWidth) / 2 });
  }, [active]);

  const choose = (index: number) => {
    setActive(index);
    activeRef.current = index;
    picker.current?.select(machines[index].model, !reduced.current);
  };

  const { item, workLabel } = machines[active];

  return (
    <div className="waehler">
      <div className="waehler-buehne" ref={stage}>
        {state === "ohne" ? (
          <Image className="size-full object-cover" src={item.images[0]} alt={item.name} width={1200} height={800} />
        ) : (
          <canvas
            ref={canvas}
            role="img"
            tabIndex={0}
            aria-label={`3D-Modell: ${item.name}. Mit den Pfeiltasten links und rechts drehen.`}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              picker.current?.turn(e.key === "ArrowLeft" ? -15 : 15);
            }}
          />
        )}
      </div>

      <div className="waehler-liste" ref={list} role="group" aria-label="Maschine auswählen">
        {machines.map((machine, index) => (
          <button
            key={machine.id}
            type="button"
            aria-pressed={index === active}
            onClick={() => choose(index)}
          >
            <span>{machine.item.name}</span>
            <small>{machine.item.value ?? machine.label}</small>
          </button>
        ))}
      </div>

      <div className="waehler-daten">
        <div aria-live="polite">
          <h3>{item.name}</h3>
          <p>
            {item.value && <b>{item.value}. </b>}
            {item.use}
          </p>
        </div>
        <div className="aktionen">
          <a
            className="btn"
            href={`${mailHref}?subject=${encodeURIComponent(`Anfrage: ${item.name}${item.value ? `, ${item.value}` : ""}`)}`}
          >
            Diese Maschine anfragen
          </a>
          {state === "bereit" && (
            <button type="button" className="btn btn-linie" disabled={busy} onClick={() => picker.current?.work()}>
              {workLabel}
            </button>
          )}
          <button type="button" className="btn btn-linie" onClick={() => setPhoto(0)}>
            Echte Fotos
          </button>
        </div>
        <p className="klein leise">
          Nicht sicher, welche passt?{" "}
          <a className="link" href={phoneHref}>
            Rufen Sie uns an
          </a>
        </p>
      </div>

      {photo !== null && (
        <Lightbox
          photos={item.images.map((src) => ({ src, alt: item.name }))}
          index={photo}
          onIndexChange={setPhoto}
          onClose={() => setPhoto(null)}
        />
      )}
    </div>
  );
}
