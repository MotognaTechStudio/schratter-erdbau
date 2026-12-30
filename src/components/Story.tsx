"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  { title: "Wir bringen die Maschine", text: "Mit dem Tieflader direkt auf Ihre Baustelle." },
  { title: "Wir heben aus", text: "Keller, Fundamente, Leitungen und Außenanlagen." },
  { title: "Wir führen das Material ab", text: "Mit dem Kipper. Schotter und Humus liefern wir auch." },
];
const starts = [0, 0.37, 0.66]; // igual que STORY_STEPS en three/story.ts

/** Recorrido en 3D ligado al scroll. Sin WebGL queda el texto. */
export default function Story() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"laden" | "bereit" | "ohne">("laden");

  useEffect(() => {
    const el = section.current;
    const target = canvas.current;
    if (!el || !target) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let story: { update: (p: number) => void; dispose: () => void } | null = null;
    let cancelled = false;
    let raf = 0;
    let shown = 0;
    let last = 0;

    const progress = () => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
    };
    const tick = (now: number) => {
      const goal = progress();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      shown += (goal - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - shown) < 0.0004) shown = goal;
      story?.update(shown);
      setStep(shown >= starts[2] ? 2 : shown >= starts[1] ? 1 : 0);
      raf = shown === goal ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      const r = el.getBoundingClientRect();
      if (raf || !story || r.bottom < 0 || r.top > window.innerHeight) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const loader = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        try {
          const { createStory } = await import("@/three/story");
          if (cancelled) return;
          story = createStory(target);
          shown = reduced ? 0.72 : progress();
          story.update(shown);
          setState("bereit");
          if (!reduced) {
            window.addEventListener("scroll", wake, { passive: true });
            wake();
          }
        } catch {
          if (!cancelled) setState("ohne");
        }
      },
      { rootMargin: "100% 0px" }
    );
    loader.observe(el);

    return () => {
      cancelled = true;
      loader.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      story?.dispose();
    };
  }, []);

  return (
    <section ref={section} className="ablauf" data-state={state} aria-labelledby="ablauf-titel">
      <div className="ablauf-buehne">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ablauf-text rahmen">
          <h2 id="ablauf-titel" className="sr-only">
            So läuft ein Auftrag ab
          </h2>
          <ol>
            {steps.map((item, index) => (
              <li key={item.title} data-active={index === step}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
