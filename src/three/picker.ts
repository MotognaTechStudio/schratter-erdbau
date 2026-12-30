import * as THREE from "three";
import { clamp01, createStage, ease } from "./kit";
import { createMachine, type Machine, type ModelKey } from "./machines";

const WORK_SECONDS: Record<ModelKey, number> = {
  minibagger: 6, bagger: 6.5, radbagger: 7, kettenbagger: 7.5, kipper: 6.5, ladekran: 9, tieflader: 6,
};
const DRIVE_SECONDS = 1.3;

export interface Picker {
  select: (key: ModelKey, animate: boolean) => void;
  work: () => void;
  turn: (degrees: number) => void;
  dispose: () => void;
}

/** Escena del selector: una máquina y giro al arrastrar. */
export function createPicker(canvas: HTMLCanvasElement, onBusy: (busy: boolean) => void): Picker {
  const stage = createStage(canvas, 15);
  const { scene, camera } = stage;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.24 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  // Sombra de contacto: asienta la máquina en el suelo
  const blob = document.createElement("canvas");
  blob.width = 256;
  blob.height = 128;
  const ctx = blob.getContext("2d")!;
  ctx.filter = "blur(14px)";
  ctx.fillRect(34, 34, 188, 60);
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blob), transparent: true, opacity: 0.5, depthWrite: false })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.006;
  scene.add(contact);

  const cache = new Map<ModelKey, Machine>();
  let key: ModelKey | null = null;
  let current: Machine | null = null;
  let leaving: Machine | null = null;
  let driveT = 1;
  let workT = 1;
  let queued = false;
  let azimuth = -0.62;
  let azimuthTarget = azimuth;
  let elevation = 0.2;
  const view = { width: 8, height: 3, y: 1.4 };
  let goal = { ...view };
  let raf = 0;
  let last = 0;

  const frame = () => {
    // Al girar, el conjunto ocupa menos ancho pero más fondo: se encuadra con holgura.
    const halfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const spread = view.width * (0.66 + 0.34 * Math.abs(Math.cos(azimuth)));
    const distance = Math.max((view.height * 0.62) / halfV, (spread * 0.54) / (halfV * camera.aspect)) + view.width * 0.15;
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * distance,
      view.y + Math.sin(elevation) * distance,
      Math.cos(azimuth) * Math.cos(elevation) * distance
    );
    camera.lookAt(0, view.y, 0);
    stage.render();
  };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let active = false;

    const k = 1 - Math.exp(-dt * 6);
    for (const name of ["width", "height", "y"] as const) {
      const d = goal[name] - view[name];
      if (Math.abs(d) > 0.004) active = true;
      view[name] += d * k;
    }
    const da = azimuthTarget - azimuth;
    if (Math.abs(da) > 0.0008) active = true;
    azimuth += da * (1 - Math.exp(-dt * 10));

    if (driveT < 1 && current) {
      driveT = clamp01(driveT + dt / DRIVE_SECONDS);
      const out = driveT * driveT;
      if (leaving) {
        const d = out * 34;
        leaving.root.position.x = -leaving.centre + d;
        leaving.roll(d);
      }
      const rest = Math.pow(1 - driveT, 3) * 30;
      current.root.position.x = -current.centre - rest;
      current.roll(-rest);
      active = true;
      if (driveT === 1) {
        if (leaving) leaving.root.visible = false;
        leaving = null;
        if (queued) {
          queued = false;
          workT = 0;
        }
      }
    } else if (workT < 1 && current && key) {
      workT = clamp01(workT + dt / WORK_SECONDS[key]);
      current.work(workT);
      active = true;
      if (workT === 1) onBusy(false);
    }

    if (current) {
      contact.position.x = current.root.position.x + current.foot[0];
      contact.scale.set(current.foot[1], current.foot[2], 1);
    }
    frame();
    raf = active ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  /* Arrastrar para girar; el desplazamiento vertical sigue siendo de la página. */
  let dragX: number | null = null;
  const down = (e: PointerEvent) => {
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (dragX === null) return;
    azimuthTarget -= ((e.clientX - dragX) / canvas.clientWidth) * Math.PI * 1.4;
    dragX = e.clientX;
    wake();
  };
  const up = () => (dragX = null);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const observer = new ResizeObserver(() => {
    stage.resize();
    frame();
  });
  observer.observe(canvas);

  return {
    select(next, animate) {
      if (next === key) return;
      let machine = cache.get(next);
      if (!machine) {
        machine = createMachine(next);
        cache.set(next, machine);
        scene.add(machine.root);
      }
      if (leaving) leaving.root.visible = false;
      leaving = animate ? current : null;
      if (current && !animate) current.root.visible = false;
      current?.work(1);
      key = next;
      current = machine;
      machine.root.visible = true;
      machine.work(1);
      goal = {
        width: machine.length + 1.8,
        height: machine.height + 0.4,
        y: machine.height * 0.43,
      };
      workT = 1;
      queued = animate;
      onBusy(animate);
      if (animate) {
        driveT = 0;
      } else {
        driveT = 1;
        machine.root.position.x = -machine.centre;
        Object.assign(view, goal);
      }
      wake();
    },
    work() {
      if (!current || driveT < 1) return;
      workT = 0;
      onBusy(true);
      wake();
    },
    turn(degrees) {
      azimuthTarget += THREE.MathUtils.degToRad(degrees);
      wake();
    },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      cache.forEach((m) => m.root.removeFromParent());
      stage.dispose();
    },
  };
}
