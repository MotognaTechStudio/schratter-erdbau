import * as THREE from "three";
import { arm, box, compact, disc, ease, extrude, lettering, live, logo, mat, profile, Ram, soil, track, tube, wheel } from "./kit";

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const rad = THREE.MathUtils.degToRad;

export interface Machine {
  root: THREE.Group;
  /** Un ciclo de trabajo, t de 0 a 1. Empieza y termina en reposo. */
  work: (t: number) => void;
  /** Giro de ruedas u orugas para la distancia recorrida. */
  roll: (metres: number) => void;
  length: number;
  height: number;
  /** Centro del conjunto en x, para encuadrar. */
  centre: number;
  /** Huella en el suelo: centro en x, largo y ancho. */
  foot: [number, number, number];
}

/* ---------- Excavadoras ---------- */

interface ExcavatorSpec {
  wheeled?: boolean;
  canopy?: boolean;
  l: number; // longitud del tren de rodaje
  w: number; // ancho total
  th: number; // altura de oruga o rueda
  shoe: number; // ancho de oruga
  body: [number, number]; // largo y alto de la superestructura
  cab: number; // altura de cabina
  boom: number;
  stick: number;
  bucket: number;
}

export const excavatorSpecs = {
  minibagger: { canopy: true, l: 1.6, w: 1.05, th: 0.4, shoe: 0.24, body: [1.25, 0.5], cab: 1.42, boom: 1.85, stick: 1.05, bucket: 0.42 },
  bagger: { l: 2.5, w: 2.0, th: 0.62, shoe: 0.4, body: [2.15, 0.75], cab: 1.6, boom: 3.0, stick: 1.6, bucket: 0.66 },
  radbagger: { wheeled: true, l: 3.0, w: 2.3, th: 0.95, shoe: 0.42, body: [2.35, 0.8], cab: 1.62, boom: 3.6, stick: 1.8, bucket: 0.74 },
  mittel: { l: 3.7, w: 2.5, th: 0.85, shoe: 0.5, body: [3.1, 1.0], cab: 1.7, boom: 4.6, stick: 2.4, bucket: 0.98 },
  kettenbagger: { l: 4.4, w: 2.9, th: 0.98, shoe: 0.6, body: [3.8, 1.15], cab: 1.75, boom: 5.7, stick: 2.9, bucket: 1.2 },
} satisfies Record<string, ExcavatorSpec>;

export interface Excavator extends Machine {
  /** Alcance, altura del bulón de la cuchara (m), ángulo de la cuchara y giro (grados). */
  pose: (reach: number, height: number, bucket: number, swing: number) => void;
  load: (amount: number) => void;
  bucketLength: number;
  maxReach: number;
}

function crawler(l: number, h: number, w: number) {
  const g = new THREE.Group();
  const r = h / 2;
  const half = l / 2 - r;
  const belt = (inset: number) => {
    const s = new THREE.Shape();
    const q = r - inset;
    s.absarc(half, r, q, -Math.PI / 2, Math.PI / 2, false);
    s.absarc(-half, r, q, Math.PI / 2, (Math.PI * 3) / 2, false);
    s.closePath();
    return s;
  };
  const outer = belt(h * 0.04);
  outer.holes.push(belt(h * 0.15));
  g.add(extrude(outer, w * 0.94, mat.gummi, 0.01));
  g.add(box(l - h * 0.9, h * 0.42, w * 0.55, mat.anthrazit, 0, r, 0, 0.04));
  for (const x of [-half, half]) {
    g.add(disc(r * 0.68, w * 0.62, mat.anthrazit, x, r));
    g.add(disc(r * 0.34, w * 0.7, mat.stahl, x, r));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tooth = box(r * 0.16, r * 0.13, w * 0.3, mat.stahl, -half + Math.cos(a) * r * 0.72, r + Math.sin(a) * r * 0.72, 0, 0.008);
    tooth.rotation.z = a;
    g.add(tooth);
  }
  const rollers = Math.max(4, Math.round(l / 0.55));
  for (let i = 0; i < rollers; i++) {
    const x = -half * 0.82 + (i / (rollers - 1)) * half * 1.64;
    g.add(disc(h * 0.13, w * 0.64, mat.stahl, x, h * 0.28, 0, 16));
  }
  // Tacos: recorren el perímetro al avanzar
  const loop = 4 * half + 2 * Math.PI * r;
  const count = Math.round(loop / (h * 0.2));
  const shoes = new THREE.InstancedMesh(new THREE.BoxGeometry((loop / count) * 0.72, h * 0.09, w), mat.gummi, count);
  shoes.castShadow = true;
  g.add(shoes);
  const dummy = new THREE.Object3D();
  const roll = (d: number) => {
    for (let i = 0; i < count; i++) {
      let s = (((i / count) * loop + d) % loop + loop) % loop;
      if (s < 2 * half) {
        dummy.position.set(half - s, h * 0.045, 0);
        dummy.rotation.z = 0;
      } else if ((s -= 2 * half) < Math.PI * r) {
        const a = -Math.PI / 2 - s / r;
        dummy.position.set(-half + Math.cos(a) * r * 0.95, r + Math.sin(a) * r * 0.95, 0);
        dummy.rotation.z = a + Math.PI / 2;
      } else if ((s -= Math.PI * r) < 2 * half) {
        dummy.position.set(-half + s, h * 0.955, 0);
        dummy.rotation.z = 0;
      } else {
        const a = Math.PI / 2 - (s - 2 * half) / r;
        dummy.position.set(half + Math.cos(a) * r * 0.95, r + Math.sin(a) * r * 0.95, 0);
        dummy.rotation.z = a + Math.PI / 2;
      }
      dummy.updateMatrix();
      shoes.setMatrixAt(i, dummy.matrix);
    }
    shoes.instanceMatrix.needsUpdate = true;
  };
  roll(0);
  return { g, roll };
}

function bucketMesh(b: number, w: number) {
  const g = new THREE.Group();
  const outline: [number, number][] = [
    [-0.06, -0.1], [-0.08, 0.12], [0.12, 0.34], [0.42, 0.46], [0.72, 0.38], [0.94, 0.14], [1.04, -0.12],
  ];
  const pts = outline.map(([x, y]) => [x * b, y * b] as [number, number]);
  // Costados
  for (const side of [-1, 1]) {
    const plate = profile(pts, 0.03 * b + 0.012, mat.anthrazit, 0.004);
    plate.position.z = side * (w / 2);
    g.add(plate);
  }
  // Fondo curvo
  const inner = pts.map(([x, y]) => [x * 0.93 + b * 0.02, y * 0.86 - b * 0.02] as [number, number]);
  g.add(profile([...pts, ...inner.reverse()], w, mat.anthrazit, 0));
  for (let i = 0; i < 5; i++) {
    const z = (i / 4 - 0.5) * w * 0.88;
    const tooth = box(0.17 * b, 0.07 * b, 0.1 * b, mat.stahl, 1.09 * b, -0.17 * b, z, 0.01);
    tooth.rotation.z = -1.15;
    g.add(tooth);
  }
  g.add(disc(0.09 * b, w * 0.62, mat.stahl, 0, 0));
  const dirt = soil(b * 0.5, 3, 0.55);
  dirt.position.set(0.46 * b, 0.02 * b, 0);
  dirt.scale.z = (w / b) * 0.95;
  dirt.visible = false;
  g.add(dirt);
  return { g, dirt };
}

export function createExcavator(key: keyof typeof excavatorSpecs): Excavator {
  const s: ExcavatorSpec = excavatorSpecs[key];
  const root = new THREE.Group();
  const [bl, bh] = s.body;
  const rolls: ((d: number) => void)[] = [];

  /* Tren de rodaje */
  if (s.wheeled) {
    const r = s.th / 2;
    root.add(box(s.l * 0.92, r * 0.62, s.w * 0.36, mat.anthrazit, 0, r * 1.25, 0, 0.05));
    for (const x of [-s.l * 0.36, s.l * 0.36]) {
      root.add(box(0.2, 0.2, s.w * 0.7, mat.anthrazit, x, r));
      for (const side of [-1, 1]) {
        const w = wheel(r, s.shoe, mat.lack);
        w.position.set(x, r, side * (s.w / 2 - s.shoe / 2));
        root.add(w);
        rolls.push((d) => (w.rotation.z = -d / r));
      }
    }
  } else {
    for (const side of [-1, 1]) {
      const t = crawler(s.l, s.th, s.shoe);
      t.g.position.z = side * (s.w / 2 - s.shoe / 2);
      root.add(t.g);
      rolls.push(t.roll);
    }
    root.add(box(s.l * 0.42, s.th * 0.42, s.w - s.shoe * 1.6, mat.anthrazit, 0, s.th * 0.62));
  }
  if (key !== "kettenbagger" && key !== "mittel") {
    // Hoja niveladora
    const bx = s.l / 2 + (s.wheeled ? 0.12 : 0.22);
    root.add(profile([[bx, s.th * 0.08], [bx + 0.1, s.th * 0.1], [bx + 0.07, s.th * 0.62], [bx, s.th * 0.62]], s.w, mat.anthrazit, 0.008));
    for (const z of [-1, 1]) root.add(box(s.l * 0.3, 0.09, 0.09, mat.anthrazit, bx - s.l * 0.15, s.th * 0.34, z * s.w * 0.2));
  }

  /* Superestructura */
  const upper = new THREE.Group();
  const deck = s.th + (s.wheeled ? 0.12 : 0.08);
  upper.position.y = deck;
  root.add(upper);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(s.w * 0.27, s.w * 0.27, 0.18, 32), mat.gummi);
  ring.position.y = -0.04;
  upper.add(ring);

  const back = -bl * 0.62;
  const front = bl * 0.38;
  const bw = s.w * 0.94;
  const cabW = s.canopy ? bw * 0.86 : Math.min(1.0, bw * 0.48);
  const cabL = s.canopy ? bl * 0.62 : Math.min(1.7, bl * 0.56);

  // Planta con la trasera redondeada; y del dibujo = -z de la máquina
  const plan = (x0: number, x1: number, y0: number, y1: number, r: number) => {
    const p = new THREE.Shape();
    p.moveTo(x1, y0);
    p.lineTo(x0 + r * 0.6, y0);
    p.quadraticCurveTo(x0, y0, x0, y0 + r);
    p.lineTo(x0, y1 - r);
    p.quadraticCurveTo(x0, y1, x0 + r * 0.6, y1);
    p.lineTo(x1, y1);
    p.closePath();
    return p;
  };
  const lay = (shape: THREE.Shape, y0: number, y1: number, m: THREE.Material, bevel: number) => {
    const o = extrude(shape, y1 - y0, m, bevel, 5);
    o.rotation.x = -Math.PI / 2;
    o.position.y = (y0 + y1) / 2;
    upper.add(o);
  };
  const round = bw * 0.34;
  const soft = Math.min(0.07, bh * 0.08);
  const cabBack = front - cabL - 0.04;
  // Faldón rojo, casco blanco y capó
  lay(plan(back, front, -bw / 2, bw / 2, round), 0.02, bh * 0.2, mat.anthrazit, 0.015);
  lay(plan(back - 0.012, back + bl * 0.6, -bw / 2 - 0.012, bw / 2 + 0.012, round), bh * 0.17, bh * 0.36, mat.rot, 0.02);
  lay(plan(back, back + bl * 0.26, -bw / 2, bw / 2, round), bh * 0.34, bh * 0.98, mat.lack, soft);
  const hoodTo = s.canopy ? back + bl * 0.45 : cabBack;
  lay(plan(back + bl * 0.27, hoodTo, -bw / 2 + 0.01, bw / 2 - 0.01, 0.03), bh * 0.34, bh * 0.94, mat.lack, soft * 0.6);
  // Depósitos a la derecha, con escalón y barandilla
  const tankW = bw * 0.36;
  if (!s.canopy) {
    const tz = -bw / 2 + tankW / 2;
    upper.add(box(front - hoodTo - 0.02, bh * 0.62, tankW, mat.lack, (hoodTo + front) / 2, bh * 0.52, tz, 0.05));
    upper.add(box(bl * 0.16, bh * 0.26, tankW * 0.94, mat.lack, front + bl * 0.02, bh * 0.34, tz, 0.04));
    upper.add(box(bl * 0.12, 0.02, tankW * 0.7, mat.schwarz, front + bl * 0.03, bh * 0.475, tz, 0.005));
    upper.add(box((front - hoodTo) * 0.8, 0.02, tankW * 0.6, mat.schwarz, (hoodTo + front) / 2, bh * 0.835, tz, 0.005));
    const rail = -bw / 2 + 0.05;
    upper.add(
      tube([[hoodTo + 0.1, bh * 0.8, rail], [hoodTo + 0.1, bh * 0.8 + 0.42, rail], [front - 0.12, bh * 0.8 + 0.42, rail], [front - 0.05, bh * 0.8, rail]], 0.017, mat.schwarz)
    );
  }
  // Rejillas, juntas de los paneles y tirador
  const ventX = back + bl * 0.27 + (hoodTo - back - bl * 0.27) / 2;
  const ventL = (hoodTo - back - bl * 0.27) * 0.72;
  for (const side of [-1, 1]) {
    const z = side * (bw / 2 - 0.004);
    upper.add(box(ventL, bh * 0.3, 0.016, mat.schwarz, ventX, bh * 0.7, z, 0.006));
    for (let i = 0; i < 6; i++) {
      const slat = box(ventL * 0.96, bh * 0.022, 0.022, mat.anthrazit, ventX, bh * (0.58 + i * 0.048), z, 0.004);
      slat.rotation.x = side * 0.5;
      upper.add(slat);
    }
    upper.add(box(0.05 + bl * 0.02, 0.022, 0.02, mat.schwarz, ventX, bh * 0.46, z, 0.005));
  }
  // Escape, luces y retrovisor
  const px = back + bl * 0.36;
  upper.add(tube([[px, bh * 0.9, -bw * 0.22], [px, bh * 1.16, -bw * 0.22], [px - 0.09, bh * 1.24, -bw * 0.22]], bl * 0.013 + 0.012, mat.schwarz));
  for (const z of [-1, 1]) upper.add(box(0.03, bh * 0.07, bw * 0.09, mat.ruecklicht, back + 0.005, bh * 0.5, z * bw * 0.22, 0.01));

  /* Cabina, a la izquierda de la máquina */
  const cab = new THREE.Group();
  cab.position.set(front - cabL + (s.canopy ? 0 : 0.06), bh * 0.2, s.canopy ? 0 : bw / 2 - cabW / 2);
  const ch = s.cab;
  // Puesto de mando
  const seatX = cabL * 0.32;
  const seatY = s.canopy ? bh * 0.86 : 0.42;
  cab.add(box(0.46, 0.12, 0.46, mat.schwarz, seatX, seatY, 0, 0.045));
  const rest = box(0.12, 0.58, 0.44, mat.schwarz, seatX - 0.25, seatY + 0.3, 0, 0.05);
  rest.rotation.z = 0.12;
  cab.add(rest, box(0.09, 0.17, 0.26, mat.schwarz, seatX - 0.3, seatY + 0.68, 0, 0.04));
  for (const z of [-0.29, 0.29]) {
    cab.add(box(0.34, 0.1, 0.1, mat.anthrazit, seatX + 0.05, seatY + 0.15, z * (s.canopy ? 0.9 : 1), 0.03));
    cab.add(tube([[seatX + 0.18, seatY + 0.18, z * 0.95], [seatX + 0.2, seatY + 0.38, z * 0.95]], 0.017, mat.schwarz));
  }
  const post = (a: [number, number], c: [number, number], z: number, d: number, m: THREE.Material) => {
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const o = box(len + d * 0.6, d, d, m, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, z, d * 0.3);
    o.rotation.z = Math.atan2(c[1] - a[1], c[0] - a[0]);
    cab.add(o);
  };
  if (s.canopy) {
    for (const z of [-1, 1]) {
      const zz = z * cabW * 0.45;
      cab.add(tube([[0.02, bh * 0.75, zz], [0.02, ch * 0.96, zz], [cabL * 0.12, ch, zz], [cabL * 0.95, ch, zz], [cabL * 1.0, ch * 0.96, zz], [cabL * 0.96, 0.1, zz]], 0.026, mat.anthrazit));
    }
    cab.add(box(cabL * 1.25, 0.075, cabW * 1.1, mat.lack, cabL * 0.48, ch + 0.04, 0, 0.035));
    cab.add(box(cabL * 0.8, 0.03, cabW * 0.7, mat.lack, cabL * 0.48, ch + 0.09, 0, 0.012));
    cab.add(box(cabL * 0.55, 0.03, cabW * 0.96, mat.schwarz, cabL * 0.75, bh * 0.1, 0, 0.01));
  } else {
    const o: [number, number][] = [[0, 0.02], [cabL, 0.02], [cabL * 1.03, ch * 0.34], [cabL * 0.9, ch * 0.95], [cabL * 0.05, ch * 0.95], [0, ch * 0.86]];
    const d = 0.07;
    // Interior visible a través del cristal
    const glassSide = o.map(([x, y]) => [x * 0.985 + cabL * 0.008, y] as [number, number]);
    cab.add(live(profile(glassSide, cabW - 0.03, mat.scheibe, 0.02)));
    cab.add(box(cabL, 0.06, cabW, mat.schwarz, cabL / 2, 0.03, 0, 0.02));
    for (const z of [-1, 1]) {
      const zz = z * (cabW / 2 - d / 2);
      for (let i = 0; i < o.length; i++) post(o[i], o[(i + 1) % o.length], zz, d, i === 2 ? mat.schwarz : mat.anthrazit);
      post([cabL * 0.52, 0.03], [cabL * 0.52, ch * 0.95], zz, d * 0.85, mat.anthrazit);
      // Panel bajo de la puerta y trasera cerrada
      cab.add(box(cabL * 0.52, ch * 0.32, 0.035, mat.lack, cabL * 0.26, ch * 0.17, z * (cabW / 2 - 0.012), 0.012));
      cab.add(profile([[cabL * 0.53, 0.02], [cabL * 0.99, 0.02], [cabL * 1.01, ch * 0.2], [cabL * 0.72, ch * 0.2], [cabL * 0.53, ch * 0.33]].map(([x, y]) => [x, y] as [number, number]), 0.035, mat.lack, 0.008).translateZ(z * (cabW / 2 - 0.012)));
      cab.add(box(0.12, 0.03, 0.03, mat.schwarz, cabL * 0.44, ch * 0.4, z * (cabW / 2 + 0.012), 0.01));
      cab.add(tube([[cabL * 0.99, ch * 0.3, z * (cabW / 2 + 0.03)], [cabL * 0.97, ch * 0.62, z * (cabW / 2 + 0.03)]], 0.014, mat.schwarz));
    }
    for (const [x, y] of [o[1], o[2], o[3], o[4], o[5]]) cab.add(box(d, d, cabW, mat.anthrazit, x * 0.985 + 0.01, y, 0, 0.02));
    cab.add(box(0.05, ch * 0.42, cabW - 0.04, mat.lack, 0.01, ch * 0.22, 0, 0.015));
    // Techo, faros de trabajo, limpiaparabrisas y pantalla
    cab.add(box(cabL * 0.95, 0.09, cabW + 0.05, mat.lack, cabL * 0.475, ch, 0, 0.04));
    cab.add(box(cabL * 0.5, 0.025, cabW * 0.6, mat.schwarz, cabL * 0.5, ch + 0.045, 0, 0.01));
    for (const z of [-0.33, 0.33]) {
      cab.add(box(0.07, 0.09, 0.13, mat.schwarz, cabL * 0.93, ch + 0.07, z * cabW, 0.02));
      cab.add(box(0.012, 0.065, 0.1, mat.scheinwerfer, cabL * 0.93 + 0.037, ch + 0.07, z * cabW, 0.005));
    }
    cab.add(tube([[cabL * 1.035, ch * 0.4, cabW * 0.3], [cabL * 0.955, ch * 0.8, cabW * 0.05]], 0.01, mat.schwarz));
    cab.add(box(0.03, 0.17, 0.22, mat.schwarz, cabL * 0.84, ch * 0.42, -cabW * 0.32, 0.01));
    // Espejo en su brazo
    cab.add(tube([[cabL * 0.97, ch * 0.72, cabW / 2], [cabL * 1.07, ch * 0.76, cabW / 2 + 0.16]], 0.012, mat.schwarz));
    cab.add(box(0.04, 0.27, 0.16, mat.schwarz, cabL * 1.08, ch * 0.72, cabW / 2 + 0.2, 0.025));
  }
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.11, 18), mat.licht);
  beacon.position.set(cabL * 0.2, ch + (s.canopy ? 0.15 : 0.1), 0);
  cab.add(beacon);
  upper.add(cab);

  /* Pluma, balancín y cuchara */
  const pivot = v(front - bl * (s.canopy ? -0.06 : 0.1), bh * 0.55, s.canopy ? 0 : -bw * 0.04);
  const boomW = s.boom * 0.055 + 0.03;
  const boom = new THREE.Group();
  boom.position.copy(pivot);
  upper.add(boom);
  if (s.canopy) upper.add(box(0.3, bh * 0.7, 0.24, mat.anthrazit, front + bl * 0.02, bh * 0.4));
  const hump = s.boom * 0.13;
  boom.add(arm(s.boom, hump, [s.boom * 0.075, s.boom * 0.12, s.boom * 0.06], boomW, mat.lack));
  // Refuerzos, bulones y mangueras
  for (const [x, y] of [[0.4, hump + s.boom * 0.045], [0.38, hump * 0.72]])
    boom.add(disc(s.boom * 0.026, boomW * 1.35, mat.anthrazit, s.boom * x, y));
  for (const z of [-0.36, -0.24, 0.24, 0.36])
    boom.add(
      tube(
        [[0.08, 0.36, 0.05], [0.2, 0.74, 0.057], [0.35, 0.98, 0.064], [0.5, 1.0, 0.066], [0.72, 0.72, 0.054], [0.95, 0.15, 0.042]].map(
          ([x, k, up]) => [s.boom * x, hump * k + s.boom * up, z * boomW] as [number, number, number]
        ),
        s.boom * 0.0042 + 0.003,
        mat.schwarz
      )
    );
  boom.add(box(s.boom * 0.045, s.boom * 0.03, boomW * 0.5, mat.schwarz, s.boom * 0.3, hump * 0.62, boomW * 0.75, 0.01));
  boom.add(disc(s.boom * 0.03, boomW * 1.5, mat.anthrazit));
  boom.add(disc(s.boom * 0.024, boomW * 1.6, mat.stahl, s.boom, 0));
  for (const side of [-1, 1]) {
    const sign = logo(s.boom * 0.26);
    sign.position.set(s.boom * 0.6, hump * 0.9, side * (boomW / 2 + 0.006));
    sign.rotation.z = -0.13;
    if (side < 0) sign.rotation.set(0, Math.PI, 0.13);
    boom.add(sign);
  }

  const stick = new THREE.Group();
  stick.position.set(s.boom, 0, 0);
  boom.add(stick);
  stick.add(arm(s.stick, 0, [s.stick * 0.07, s.stick * 0.17, s.stick * 0.08], boomW * 0.82, mat.lack, -s.stick * 0.2));

  const bucketG = new THREE.Group();
  bucketG.position.set(s.stick, 0, 0);
  stick.add(bucketG);
  const { g: bucket, dirt } = bucketMesh(s.bucket, s.bucket * 0.98);
  bucketG.add(bucket);
  for (const side of [-1, 1])
    stick.add(tube([[-s.stick * 0.12, s.stick * 0.1, side * boomW * 0.3], [s.stick * 0.3, s.stick * 0.115, side * boomW * 0.3], [s.stick * 0.55, s.stick * 0.09, side * boomW * 0.3]], s.boom * 0.004 + 0.003, mat.schwarz));
  // Varillaje de la cuchara: balancín y biela se encuentran en "joint"
  const rockerAt = v(s.stick - s.bucket * 0.42, 0);
  const ear = v(-0.02 * s.bucket, s.bucket * 0.3);
  const joint = new THREE.Object3D();
  stick.add(joint);
  stick.add(disc(s.bucket * 0.06, boomW * 1.15, mat.stahl, rockerAt.x, 0));
  const earW = new THREE.Vector3();

  const r = s.boom * 0.016 + 0.012;
  const rams = [
    ...[-1, 1].map(
      (side) =>
        new Ram(upper, [upper, v(pivot.x + s.boom * 0.045, bh * 0.22, pivot.z + side * boomW * 0.85)],
          [boom, v(s.boom * 0.38, hump * 0.72, side * boomW * 0.85)], r * 1.15, s.boom * 0.27)
    ),
    new Ram(upper, [boom, v(s.boom * 0.4, hump + s.boom * 0.075)], [stick, v(-s.stick * 0.19, s.stick * 0.02)], r * 1.1, s.boom * 0.36),
    new Ram(upper, [stick, v(s.stick * 0.08, s.stick * 0.13)], [joint, v(0, 0)], r * 0.95, s.stick * 0.4),
    ...[-1, 1].flatMap((side) => {
      const z = side * boomW * 0.56;
      return [
        new Ram(upper, [stick, v(rockerAt.x, 0, z)], [joint, v(0, 0, z)], r * 0.75, 9, mat.schwarz),
        new Ram(upper, [bucketG, v(ear.x, ear.y, z * 0.8)], [joint, v(0, 0, z * 0.8)], r * 0.75, 9, mat.schwarz),
      ];
    }),
  ];

  const L = s.boom;
  const S = s.stick;
  const hp = deck + pivot.y;
  const maxReach = pivot.x + (L + S) * 0.95;

  const pose: Excavator["pose"] = (reach, height, bucketDeg, swing) => {
    const tx = Math.max(reach - pivot.x, 0.2);
    const ty = height - hp;
    const d = THREE.MathUtils.clamp(Math.hypot(tx, ty), Math.abs(L - S) * 1.02, (L + S) * 0.985);
    const base = Math.atan2(ty, tx);
    const a = Math.acos(THREE.MathUtils.clamp((L * L + d * d - S * S) / (2 * L * d), -1, 1));
    const boomA = base + a;
    const stickA = Math.atan2(Math.sin(base) * d - Math.sin(boomA) * L, Math.cos(base) * d - Math.cos(boomA) * L);
    boom.rotation.z = boomA;
    stick.rotation.z = stickA - boomA;
    bucketG.rotation.z = rad(bucketDeg) - stickA;
    earW.copy(ear).applyAxisAngle(v(0, 0, 1), bucketG.rotation.z).add(bucketG.position);
    const link = s.bucket * 0.43;
    const ex = earW.x - rockerAt.x;
    const ey = earW.y;
    const gap = Math.min(Math.hypot(ex, ey), link * 1.98);
    const lift = Math.atan2(ey, ex) + Math.acos(gap / 2 / link);
    joint.position.set(rockerAt.x + Math.cos(lift) * link, Math.sin(lift) * link, 0);
    upper.rotation.y = rad(swing);
    root.updateMatrixWorld(true);
    rams.forEach((ram) => ram.update());
  };
  const load = (amount: number) => {
    dirt.visible = amount > 0.02;
    dirt.scale.x = dirt.scale.y = Math.max(amount, 0.01);
  };

  const B = s.bucket;
  const R = maxReach;
  const rows = [
    [0, R * 0.6, B * 1.35, -165, 0],
    [0.16, R * 0.86, B * 1.25, -70, 0],
    [0.24, R * 0.84, B * 1.02, -82, 0],
    [0.42, R * 0.56, B * 0.86, -132, 0],
    [0.52, R * 0.56, B * 1.7, -182, 0],
    [0.68, R * 0.64, B * 2.7, -182, 62],
    [0.78, R * 0.7, B * 2.7, -62, 62],
    [0.86, R * 0.68, B * 2.6, -80, 50],
    [1, R * 0.6, B * 1.35, -165, 0],
  ];
  const work = (t: number) => {
    const [x, y, b, sw] = track(rows, t);
    pose(x, y, b, sw);
    load(t < 0.3 ? 0 : t < 0.5 ? (t - 0.3) / 0.2 : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.07);
  };
  const roll = (d: number) => rolls.forEach((fn) => fn(d));
  work(0);
  compact(root);

  const reachRest = R * 0.6 + B * 0.4;
  return {
    root, work, roll, pose, load,
    bucketLength: B,
    maxReach,
    foot: [0, s.l * 1.35, s.w * 1.6],
    length: reachRest - back,
    centre: (reachRest + back) / 2,
    height: Math.max(deck + bh * 0.2 + ch, hp + L * 0.72),
  };
}

/* ---------- Camiones ---------- */

function truckCab(w: number) {
  const g = new THREE.Group();
  const L = 2.15;
  const ax = 1.27; // eje delantero respecto a la trasera de la cabina
  const ar = 0.7;
  const a0 = Math.asin(0.43 / ar);
  // Perfil: x=0 es la trasera de la cabina, el frontal queda en x=L
  const body = new THREE.Shape();
  body.moveTo(0, 0.95);
  body.lineTo(ax - ar * Math.cos(a0), 0.95); // absarc no une el primer punto
  body.absarc(ax, 0.52, ar, Math.PI - a0, a0, true);
  body.lineTo(L, 0.95);
  body.lineTo(L + 0.06, 1.5);
  body.lineTo(L + 0.02, 1.95);
  body.lineTo(L - 0.17, 2.9);
  body.quadraticCurveTo(L - 0.22, 3.1, L - 0.46, 3.14);
  body.lineTo(0.18, 3.14);
  body.quadraticCurveTo(0, 3.12, 0, 2.94);
  body.closePath();
  g.add(extrude(body, w, mat.lack, 0.11, 6));
  // Paso de rueda
  const arch = new THREE.Shape();
  arch.absarc(ax, 0.52, ar + 0.05, Math.PI - 0.1, 0.1, true);
  arch.absarc(ax, 0.52, ar - 0.03, 0.1, Math.PI - 0.1, false);
  g.add(extrude(arch, w + 0.05, mat.anthrazit, 0.02));

  // Parabrisas y ventanillas: marco negro y cristal
  g.add(profile([[L - 0.12, 1.9], [L + 0.035, 1.9], [L - 0.165, 2.9], [L - 0.3, 2.9]], w - 0.2, mat.schwarz, 0.015));
  g.add(profile([[L - 0.12, 1.98], [L + 0.034, 1.98], [L - 0.145, 2.84], [L - 0.3, 2.84]], w - 0.3, mat.glas, 0.01));
  g.add(profile([[0.66, 1.88], [L - 0.1, 1.82], [L - 0.31, 2.8], [0.66, 2.8]], w + 0.012, mat.schwarz, 0.006));
  g.add(profile([[0.72, 1.95], [L - 0.19, 1.9], [L - 0.36, 2.74], [0.72, 2.74]], w + 0.022, mat.glas, 0.006));
  for (const z of [-0.75, 0.1]) g.add(tube([[L + 0.05, 1.93, z], [L + 0.005, 2.16, z + 0.62]], 0.013, mat.schwarz));

  // Visera con el lema y puente de luces
  g.add(profile([[L - 0.34, 2.9], [L + 0.05, 2.76], [L + 0.06, 2.8], [L - 0.02, 3.07], [L - 0.34, 3.17]], w - 0.08, mat.schwarz, 0.025));
  const motto = lettering("PARTNER AM BAU", 1.75, "#ffffff");
  motto.position.set(L + 0.05, 2.93, 0);
  motto.rotation.set(0, Math.PI / 2, 0);
  motto.rotateX(-0.29);
  g.add(motto);
  g.add(box(0.2, 0.05, 1.7, mat.schwarz, L - 0.62, 3.17, 0, 0.02));
  for (const z of [-0.66, 0.66]) g.add(box(0.17, 0.1, 0.36, mat.licht, L - 0.62, 3.23, z, 0.035));

  // Parrilla
  g.add(profile([[L - 0.05, 0.98], [L + 0.035, 0.98], [L + 0.085, 1.5], [L, 1.5]], w * 0.68, mat.schwarz, 0.012));
  for (let i = 0; i < 4; i++) {
    const slat = box(0.05, 0.05, w * 0.64, mat.anthrazit, L + 0.055 + i * 0.012, 1.08 + i * 0.115, 0, 0.015);
    slat.rotation.z = -0.25;
    g.add(slat);
  }
  // Parachoques con las esquinas metidas, faros y estribo
  const plan = new THREE.Shape();
  const bw = w / 2 + 0.03;
  plan.moveTo(L - 0.17, -bw);
  plan.lineTo(L - 0.02, -bw);
  plan.quadraticCurveTo(L + 0.17, -bw + 0.03, L + 0.2, -bw + 0.42);
  plan.lineTo(L + 0.22, 0);
  plan.lineTo(L + 0.2, bw - 0.42);
  plan.quadraticCurveTo(L + 0.17, bw - 0.03, L - 0.02, bw);
  plan.lineTo(L - 0.17, bw);
  plan.closePath();
  const slab = (y0: number, y1: number, m: THREE.Material, scale = 1) => {
    const o = extrude(plan, y1 - y0, m, 0.035, 4);
    o.rotation.x = -Math.PI / 2;
    o.position.y = (y0 + y1) / 2;
    o.scale.y = scale;
    g.add(o);
  };
  slab(0.62, 1.02, mat.anthrazit);
  slab(0.36, 0.6, mat.anthrazit, 0.97);
  g.add(box(0.05, 0.12, 1.1, mat.schwarz, L + 0.2, 0.49, 0, 0.02));
  g.add(tube([[L + 0.2, 0.42, -0.62], [L + 0.27, 0.42, -0.5], [L + 0.27, 0.42, 0.5], [L + 0.2, 0.42, 0.62]], 0.028, mat.chrom));
  for (const z of [-1, 1]) {
    const lamp = box(0.1, 0.2, 0.46, mat.schwarz, L + 0.155, 0.82, z * (w / 2 - 0.3), 0.04);
    lamp.rotation.y = z * 0.2;
    g.add(lamp);
    for (const [dz, r] of [[-0.11, 0.07], [0.09, 0.055]]) {
      const lens = disc(r, 0.03, mat.scheinwerfer, L + 0.21 - (dz > 0 ? 0.035 : 0), 0.82, z * (w / 2 - 0.3 + dz), 24);
      lens.rotation.y = Math.PI / 2 + z * 0.2;
      g.add(lens);
    }
    g.add(box(0.03, 0.05, 0.2, mat.scheinwerfer, L + 0.17, 0.5, z * (w / 2 - 0.34), 0.012));

    // Peldaños detrás de la rueda
    g.add(box(0.3, 0.52, 0.3, mat.anthrazit, 0.42, 0.7, z * (w / 2 - 0.15), 0.04));
    for (const y of [0.56, 0.78]) g.add(box(0.24, 0.05, 0.02, mat.alu, 0.42, y, z * (w / 2 + 0.004), 0.008));

    // Juntas de la puerta y tirador
    const face = z * (w / 2 + 0.001);
    g.add(box(0.012, 1.72, 0.008, mat.schwarz, 0.58, 2.0, face, 0.003));
    g.add(box(0.012, 0.6, 0.008, mat.schwarz, L - 0.12, 1.52, face, 0.003));
    g.add(box(0.18, 0.06, 0.03, mat.schwarz, 0.76, 1.79, face, 0.015));

    // Retrovisores
    const mz = z * (w / 2 + 0.24);
    g.add(tube([[L - 0.2, 2.72, z * (w / 2 - 0.02)], [L - 0.02, 2.76, mz], [L - 0.02, 2.1, mz], [L - 0.14, 1.98, z * (w / 2)]], 0.018, mat.schwarz));
    g.add(box(0.13, 0.5, 0.22, mat.schwarz, L - 0.03, 2.48, mz, 0.05));
    g.add(box(0.13, 0.2, 0.22, mat.schwarz, L - 0.03, 2.1, mz, 0.05));
    g.add(box(0.01, 0.42, 0.17, mat.chrom, L - 0.1, 2.48, mz, 0.004));

    // Franjas rojas de la puerta y rótulo
    for (const [y0, len, h] of [[1.6, 1.9, 0.15], [1.49, 1.4, 0.07]]) {
      const swoosh = new THREE.Shape();
      swoosh.moveTo(0.12, y0);
      swoosh.quadraticCurveTo(0.12 + len * 0.6, y0 + h * 0.1, 0.12 + len, y0 + h * 0.1);
      swoosh.quadraticCurveTo(0.12 + len * 0.55, y0 + h, 0.12, y0 + h);
      swoosh.closePath();
      const stripe = extrude(swoosh, 0.008, mat.rot, 0);
      stripe.position.z = z * (w / 2 + 0.003);
      g.add(stripe);
    }
    const sign = logo(0.95);
    sign.position.set(1.2, 1.38, z * (w / 2 + 0.008));
    if (z < 0) sign.rotation.y = Math.PI;
    g.add(sign);
  }
  const frontSign = logo(1.55);
  frontSign.position.set(L + 0.066, 1.7, 0);
  frontSign.rotation.set(0, Math.PI / 2, 0);
  frontSign.rotateX(-0.088);
  g.add(frontSign);
  // Toma de aire detrás de la cabina
  g.add(box(0.16, 1.7, 0.3, mat.schwarz, -0.04, 2.0, -w / 2 + 0.32, 0.05));
  return g;
}

const W = 2.5;
const WR = 0.52;

function chassis(axles: number[], from: number, to: number) {
  const root = new THREE.Group();
  const wheels: THREE.Group[] = [];
  for (const z of [-0.42, 0.42]) root.add(box(to - from, 0.24, 0.1, mat.anthrazit, (from + to) / 2, 0.98, z, 0.01));
  for (const x of axles) {
    root.add(box(0.16, 0.16, W * 0.8, mat.anthrazit, x, WR));
    for (const z of [-1, 1]) {
      const wh = wheel(WR, 0.34, mat.alu);
      wh.position.set(x, WR, z * (W / 2 - 0.2));
      root.add(wh);
      wheels.push(wh);
      if (x > 2.3) continue; // el paso de rueda delantero va en la cabina
      const fender = new THREE.Shape();
      fender.absarc(0, 0, WR + 0.13, 0.25, Math.PI - 0.25, false);
      fender.absarc(0, 0, WR + 0.08, Math.PI - 0.25, 0.25, true);
      const f = extrude(fender, 0.4, mat.anthrazit, 0.005);
      f.position.set(x, WR, z * (W / 2 - 0.15));
      root.add(f);
    }
  }
  // Cardán, travesaños, calderines y trasera con luces
  const shaft = disc(0.06, to - from - 1.6, mat.stahl, (from + to) / 2 - 0.3, 0.72, 0, 16);
  shaft.rotation.y = Math.PI / 2;
  root.add(shaft);
  for (let x = from + 0.5; x < to - 1.8; x += 1.1) root.add(box(0.08, 0.18, 0.8, mat.anthrazit, x, 0.98, 0, 0.01));
  root.add(box(0.08, 0.14, W - 0.3, mat.anthrazit, from - 0.02, 0.62, 0, 0.02));
  for (const z of [-1, 1]) {
    root.add(box(0.08, 0.36, 0.08, mat.anthrazit, from, 0.78, z * 0.5, 0.01));
    root.add(box(0.07, 0.15, 0.42, mat.schwarz, from - 0.02, 0.86, z * (W / 2 - 0.32), 0.02));
    root.add(box(0.02, 0.1, 0.22, mat.ruecklicht, from - 0.06, 0.86, z * (W / 2 - 0.24), 0.008));
    root.add(box(0.02, 0.1, 0.1, mat.licht, from - 0.06, 0.86, z * (W / 2 - 0.43), 0.008));
  }
  return { root, roll: (d: number) => wheels.forEach((wh) => (wh.rotation.z = -d / WR)) };
}

/** Depósito de aluminio con sus abrazaderas. */
function tank(x: number, z: number, l = 1.1) {
  const g = new THREE.Group();
  g.add(box(l, 0.56, 0.54, mat.alu, x, 0.82, z, 0.13));
  for (const dx of [-0.3, 0.3]) g.add(box(0.05, 0.58, 0.56, mat.schwarz, x + dx * l, 0.82, z, 0.135));
  g.add(disc(0.05, 0.06, mat.schwarz, x + l * 0.4, 1.05, z + Math.sign(z) * 0.24, 16));
  return g;
}

/** Tabla lateral de aluminio con perfiles horizontales; cara exterior hacia +z. */
function sideWall(length: number, h: number) {
  const rows = Math.max(3, Math.round(h / 0.2));
  const step = h / rows;
  const s = new THREE.Shape();
  s.moveTo(-0.035, 0);
  for (let i = 0; i < rows; i++) {
    const y = i * step;
    s.lineTo(0.012, y);
    s.lineTo(0.012, y + step * 0.1);
    s.lineTo(0.03, y + step * 0.2);
    s.lineTo(0.03, y + step * 0.86);
    s.lineTo(0.012, y + step * 0.96);
  }
  s.lineTo(0.012, h);
  s.lineTo(-0.035, h);
  s.closePath();
  const m = extrude(s, length, mat.alu, 0);
  m.rotation.y = -Math.PI / 2;
  return m;
}

/** Caja basculante de aluminio; el origen es la bisagra trasera. */
function tipperBed(length: number, h: number) {
  const g = new THREE.Group();
  const t = 0.07;
  g.add(box(length, 0.1, W - 0.04, mat.stahl, length / 2, 0.06, 0, 0.01));
  for (const z of [-0.42, 0.42]) g.add(box(length - 0.1, 0.12, 0.1, mat.anthrazit, length / 2, -0.04, z, 0.01));
  for (let i = 0; i < Math.round(length / 0.6); i++) g.add(box(0.07, 0.07, W - 0.1, mat.anthrazit, 0.3 + i * 0.6, 0.0, 0, 0.01));
  for (const z of [-1, 1]) {
    const wall = sideWall(length - 0.1, h);
    wall.position.set(length / 2, 0.11, z * (W / 2 - 0.035));
    if (z < 0) wall.rotation.y = Math.PI / 2;
    g.add(wall);
    g.add(box(length, 0.07, 0.1, mat.alu, length / 2, h + 0.13, z * (W / 2 - 0.03), 0.025));
    g.add(box(length, 0.1, 0.06, mat.anthrazit, length / 2, 0.07, z * (W / 2), 0.02));
    // Teleros, bisagras y cierres
    const posts = length > 5 ? [0.05, length / 2, length - 0.05] : [0.05, length - 0.05];
    for (const x of posts) {
      g.add(box(0.12, h + 0.1, 0.12, mat.stahl, x, h / 2 + 0.1, z * (W / 2 - 0.01), 0.02));
      g.add(box(0.05, 0.16, 0.05, mat.schwarz, x, h * 0.86, z * (W / 2 + 0.06), 0.015));
    }
    for (let x = 0.55; x < length - 0.3; x += 0.95) g.add(box(0.09, 0.14, 0.05, mat.schwarz, x, 0.12, z * (W / 2 + 0.02), 0.015));
  }
  // Frontal alto con refuerzos
  g.add(box(t, h + 0.3, W, mat.alu, length - t / 2, h / 2 + 0.22, 0, 0.02));
  for (const z of [-0.8, 0, 0.8]) g.add(box(0.06, h + 0.2, 0.1, mat.stahl, length + 0.02, h / 2 + 0.2, z, 0.015));
  const gate = new THREE.Group();
  gate.position.set(0, h + 0.1, 0);
  const rear = sideWall(W - 0.2, h);
  rear.rotation.y = Math.PI;
  rear.position.y = -h;
  gate.add(rear);
  g.add(gate);
  const heap = soil(1, 5, 0.42);
  heap.position.set(length / 2, h * 0.72, 0);
  heap.visible = false;
  g.add(heap);
  const fill = (k: number) => {
    heap.visible = k > 0.02;
    heap.scale.set(length * 0.47 * (0.5 + k * 0.5), k * 1.35, W * 0.44 * (0.6 + k * 0.4));
    heap.position.y = h * (0.2 + 0.55 * k);
  };
  return { g, gate, fill };
}

export interface Tipper extends Machine {
  fill: (amount: number) => void;
}

/** 4-Achs-Kipper. El origen queda en el centro del vehículo. */
export function createTipper(): Tipper {
  const { root, roll } = chassis([-3.1, -1.72, 2.0, 3.45], -4.1, 4.2);
  const cab = truckCab(W);
  cab.position.set(2.15, 0, 0);
  root.add(cab);
  root.add(tank(0.35, 0.95), box(1.1, 0.5, 0.5, mat.anthrazit, 0.35, 0.82, -0.95, 0.05));
  const bed = tipperBed(5.9, 1.25);
  bed.g.position.set(-4.0, 1.2, 0);
  root.add(bed.g);
  const ram = new Ram(root, [root, v(1.5, 1.0)], [bed.g, v(5.7, 0.1)], 0.11, 0.9);
  const tip = (deg: number) => {
    bed.g.rotation.z = rad(deg);
    bed.gate.rotation.z = -rad(deg * 1.05);
    root.updateMatrixWorld(true);
    ram.update();
  };
  tip(0);
  const work = (t: number) => {
    tip(track([[0, 0], [0.45, 42], [0.62, 42], [1, 0]], t)[0]);
    bed.fill(t > 0 && t < 0.62 ? 1 - ease((t - 0.25) / 0.33) : 0);
  };
  compact(root);
  return { root, roll, work, fill: bed.fill, foot: [0.1, 10, 4.2], length: 8.6, centre: 0.1, height: 5.9 };
}

/** Cuchara bivalva colgada del rotor. El origen es el bulón superior. */
function clamshell() {
  const g = new THREE.Group();
  const w = 0.72;
  g.add(disc(0.055, 0.3, mat.stahl), box(0.12, 0.2, 0.1, mat.schwarz, 0, -0.1, 0, 0.02));
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 24), mat.schwarz);
  rotor.position.y = -0.27;
  g.add(rotor);
  g.add(box(0.34, 0.34, 0.4, mat.rot, 0, -0.52, 0, 0.05));
  const shells = [-1, 1].map((side) => {
    const jaw = new THREE.Group();
    jaw.position.set(side * 0.13, -0.62, 0);
    const R = 0.56;
    // Cuarto de cilindro: del filo central hacia fuera y arriba
    const outer = new THREE.Shape();
    outer.moveTo(-side * 0.13, -R);
    outer.absarc(-side * 0.13, 0, R, -Math.PI / 2, side > 0 ? -0.12 : -Math.PI + 0.12, side < 0);
    outer.lineTo(side * 0.06, 0.05);
    outer.closePath();
    for (const z of [-1, 1]) {
      const plate = extrude(outer, 0.03, mat.rot, 0.006);
      plate.position.z = z * (w / 2);
      jaw.add(plate);
    }
    const skin = new THREE.Shape();
    const from = -Math.PI / 2;
    const to = side > 0 ? -0.12 : -Math.PI + 0.12;
    skin.absarc(-side * 0.13, 0, R, from, to, side < 0);
    skin.absarc(-side * 0.13, 0, R - 0.035, to, from, side > 0);
    skin.closePath();
    jaw.add(extrude(skin, w, mat.rot, 0));
    for (let i = 0; i < 5; i++) jaw.add(box(0.05, 0.13, 0.07, mat.stahl, -side * 0.105, -R - 0.01, (i / 4 - 0.5) * w * 0.86, 0.012));
    jaw.add(disc(0.05, 0.5, mat.stahl));
    g.add(jaw);
    return jaw;
  });
  const dirt = soil(0.4, 4, 0.75);
  dirt.position.y = -0.82;
  g.add(dirt);
  const set = (open: number, full: number) => {
    shells[0].rotation.z = -open * 0.85;
    shells[1].rotation.z = open * 0.85;
    dirt.visible = full > 0.03;
    dirt.scale.setScalar(Math.max(full, 0.01));
  };
  return { g, set, depth: 1.2 };
}

/** Kipper con grúa plegable y cuchara bivalva detrás de la cabina. */
export function createCraneTruck(): Machine {
  const { root, roll } = chassis([-2.9, -1.5, 2.62], -3.9, 3.4);
  const cab = truckCab(W);
  cab.position.set(1.35, 0, 0);
  root.add(cab);
  const bed = tipperBed(4.35, 0.8);
  bed.g.position.set(-3.95, 1.2, 0);
  root.add(bed.g);
  bed.fill(0.5);
  root.add(tank(-0.15, 0.95, 0.95), box(0.9, 0.5, 0.5, mat.anthrazit, -0.15, 0.82, -0.95, 0.05));

  /* Base, estabilizadores y mandos */
  const x0 = 0.84;
  root.add(box(0.5, 0.34, W - 0.16, mat.schwarz, x0, 1.22, 0, 0.04));
  root.add(box(0.3, 0.22, W - 0.02, mat.rot, x0, 1.22, 0, 0.03));
  const legs = [-1, 1].map((z) => {
    const housing = box(0.2, 0.95, 0.2, mat.schwarz, x0, 1.25, z * (W / 2 - 0.02), 0.03);
    root.add(housing);
    const leg = new THREE.Group();
    const rod = disc(0.055, 0.95, mat.chrom, 0, 0, 0, 20);
    rod.rotation.x = Math.PI / 2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.08, 24), mat.schwarz);
    foot.position.y = -0.48;
    foot.castShadow = true;
    leg.add(rod, foot);
    leg.position.set(x0, 1.2, z * (W / 2 - 0.02));
    root.add(leg);
    for (let i = 0; i < 5; i++) root.add(box(0.02, 0.15, 0.02, i % 2 ? mat.rot : mat.schwarz, x0 - 0.2 + i * 0.05, 1.5, z * (W / 2 - 0.12), 0.006));
    return leg;
  });

  /* Columna */
  const slew = new THREE.Group();
  slew.position.set(x0, 1.38, 0);
  root.add(slew);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.26, 32), mat.schwarz);
  turret.position.y = 0.12;
  turret.castShadow = true;
  slew.add(turret);
  slew.add(profile([[-0.17, 0.2], [0.17, 0.2], [0.15, 1.3], [0.24, 1.74], [0.08, 1.92], [-0.12, 1.86], [-0.17, 1.4]], 0.36, mat.rot, 0.035));
  for (const z of [-0.09, 0.09]) slew.add(tube([[-0.2, 0.2, z], [-0.21, 1.0, z], [-0.16, 1.7, z]], 0.017, mat.schwarz));

  /* Brazos */
  const px = 0.06;
  const py = 1.72;
  const L = 2.75;
  const S = 2.3;
  const main = new THREE.Group();
  main.position.set(px, py, 0);
  slew.add(main);
  main.add(profile([[-0.14, -0.13], [0.5, -0.24], [L * 0.6, -0.2], [L + 0.08, -0.1], [L + 0.1, 0.1], [L * 0.6, 0.14], [0.1, 0.17], [-0.14, 0.1]], 0.27, mat.rot, 0.03));
  main.add(disc(0.09, 0.44, mat.schwarz), disc(0.085, 0.4, mat.schwarz, L, 0));
  for (const z of [-0.06, 0, 0.06]) main.add(tube([[0.1, 0.2, z], [L * 0.5, 0.18, z], [L * 0.94, 0.15, z]], 0.015, mat.schwarz));
  const mainSign = [-1, 1].map((z) => {
    const sign = lettering("SCHRATTER", 1.15, "#ffffff");
    sign.position.set(L * 0.56, -0.03, z * 0.138);
    if (z < 0) sign.rotation.y = Math.PI;
    return sign;
  });
  main.add(...mainSign);

  const jib = new THREE.Group();
  jib.position.x = L;
  main.add(jib);
  jib.add(profile([[-0.34, 0.06], [-0.3, 0.24], [0.1, 0.2], [S, 0.13], [S, -0.13], [0.0, -0.16]], 0.25, mat.rot, 0.025));
  const sections = [0.2, 0.165, 0.13].map((h, i) => {
    const part = new THREE.Group();
    part.add(box(S - 0.1, h, h * 0.92, mat.schwarz, S / 2 + 0.05, 0, 0, 0.015));
    part.add(box(0.09, h + 0.045, h * 0.92 + 0.045, mat.anthrazit, S - 0.03, 0, 0, 0.015));
    part.position.x = 0.05 + i * 0.07;
    jib.add(part);
    return part;
  });
  // Cilindros de extensión y mangueras sobre el brazo
  for (const z of [-0.05, 0.05]) jib.add(tube([[0.15, 0.24, z], [S * 0.5, 0.2, z], [S - 0.08, 0.17, z]], 0.017, mat.schwarz));
  jib.add(box(0.1, 0.12, 0.18, mat.schwarz, S - 0.1, 0.16, 0, 0.02));
  const tip = new THREE.Object3D();
  jib.add(tip);
  const grab = clamshell();
  slew.add(grab.g);

  const rams = [
    new Ram(slew, [slew, v(0.2, 0.42)], [main, v(L * 0.36, -0.22)], 0.085, 0.95),
    new Ram(slew, [main, v(L * 0.42, 0.2)], [jib, v(-0.3, 0.17)], 0.062, 0.95),
  ];
  const at = new THREE.Vector3();
  const baseY = slew.position.y + py;

  /** Alcance y altura de la punta, giro, extensión, apertura, carga y apoyos. */
  const pose = (reach: number, height: number, swing: number, out: number, open: number, full: number, legDown: number) => {
    const arm2 = S + 0.24 + out;
    const x = reach - px;
    const y = height - baseY;
    const d = THREE.MathUtils.clamp(Math.hypot(x, y), Math.abs(L - arm2) + 0.05, (L + arm2) * 0.995);
    const base = Math.atan2(y, x);
    const a = base + Math.acos(THREE.MathUtils.clamp((L * L + d * d - arm2 * arm2) / (2 * L * d), -1, 1));
    const b = Math.atan2(Math.sin(base) * d - Math.sin(a) * L, Math.cos(base) * d - Math.cos(a) * L);
    main.rotation.z = a;
    jib.rotation.z = b - a;
    slew.rotation.y = rad(swing);
    sections.forEach((part, i) => (part.position.x = 0.05 + i * 0.07 + (out * (i + 1)) / 3));
    tip.position.x = arm2;
    legs.forEach((leg) => (leg.position.y = 1.2 - legDown * 0.68));
    root.updateMatrixWorld(true);
    grab.g.position.copy(slew.worldToLocal(tip.localToWorld(at.set(0, 0, 0))));
    grab.g.rotation.y = -rad(swing) * 0.5;
    grab.set(open, full);
    rams.forEach((ram) => ram.update());
  };

  // Montón que crece donde descarga la cuchara
  const pile = soil(0.85, 6, 0.5);
  pile.position.set(x0, 0, 3.7);
  root.add(pile);

  const rows = [
    [0, 3.9, 3.12, 180, 0, 0, 0],
    [0.1, 3.9, 3.12, 180, 0, 0, 1],
    [0.2, 3.5, 3.9, 180, 0, 1, 1],
    [0.3, 3.3, 3.0, 180, 0, 1, 1],
    [0.37, 3.3, 3.0, 180, 0, 0, 1],
    [0.48, 3.4, 4.6, 180, 0.2, 0, 1],
    [0.64, 3.7, 3.6, 270, 1.1, 0, 1],
    [0.69, 3.7, 2.5, 270, 1.1, 0, 1],
    [0.74, 3.7, 2.5, 270, 1.1, 1, 1],
    [0.8, 3.5, 4.2, 270, 0.7, 0.4, 1],
    [0.93, 3.7, 4.0, 180, 0, 0, 1],
    [1, 3.9, 3.12, 180, 0, 0, 0],
  ];
  const work = (t: number) => {
    const [reach, height, swing, out, open, legDown] = track(rows, t);
    const taken = ease((t - 0.32) / 0.05);
    const dropped = ease((t - 0.7) / 0.05);
    pose(reach, height, swing, out, open, taken - dropped, legDown);
    const heap = t >= 1 ? 0 : dropped;
    pile.visible = heap > 0.02;
    pile.scale.setScalar(Math.max(heap, 0.01));
  };
  work(0);
  compact(root);
  return { root, roll, work, foot: [-0.2, 9, 4.2], length: 7.6, centre: -0.2, height: 6.3 };
}

export interface LowLoader extends Machine {
  ramps: (down: number) => void;
  /** Altura de la plataforma y posición del borde trasero, en x local. */
  deck: number;
  rear: number;
  rampLength: number;
}

/** Kipper con Tieflader. El borde trasero del remolque está en x = rear. */
export function createLowLoader(): LowLoader {
  const root = new THREE.Group();
  const truck = chassis([-2.4, -1.05, 2.6], -3.4, 3.4);
  const cab = truckCab(W);
  cab.position.set(1.35, 0, 0);
  truck.root.add(cab);
  const bed = tipperBed(4.5, 0.8);
  bed.g.position.set(-3.4, 1.2, 0);
  truck.root.add(bed.g);
  truck.root.add(tank(0.25, 0.95), box(1.0, 0.5, 0.5, mat.anthrazit, 0.25, 0.82, -0.95, 0.05));
  truck.root.position.x = 5.3;
  root.add(truck.root);

  const deck = 0.92;
  const len = 8.0;
  const rear = -7.4;
  const trailer = new THREE.Group();
  root.add(trailer);
  const cx = rear + len / 2;
  trailer.add(box(len, 0.2, 0.9, mat.anthrazit, cx, deck - 0.24, 0, 0.02));
  trailer.add(box(len, 0.12, W, mat.alu, cx, deck - 0.09, 0, 0.02));
  for (let i = 0; i < 5; i++) trailer.add(box(len - 0.2, 0.05, 0.42, mat.holz, cx, deck - 0.02, (i - 2) * 0.47, 0.01));
  const wheels: THREE.Group[] = [];
  const tr = 0.4;
  for (const x of [rear + 1.5, rear + 2.45, rear + len - 1.0])
    for (const z of [-1, 1]) {
      const wh = wheel(tr, 0.3, mat.alu);
      wh.position.set(x, tr, z * (W / 2 - 0.16));
      trailer.add(wh);
      wheels.push(wh);
    }
  // Largueros, guardabarros, luces y señalización
  for (const z of [-1, 1]) {
    trailer.add(box(len, 0.1, 0.05, mat.anthrazit, cx, deck - 0.09, z * (W / 2), 0.015));
    for (let i = 0; i < 7; i++) trailer.add(box(0.08, 0.05, 0.05, mat.chrom, rear + 0.6 + i * 1.12, deck - 0.03, z * (W / 2 + 0.015), 0.015));
    trailer.add(box(2.1, 0.03, 0.34, mat.schwarz, rear + 1.98, deck - 0.17, z * (W / 2 - 0.16), 0.01));
    trailer.add(box(0.05, 0.14, 0.4, mat.schwarz, rear + 0.02, deck - 0.3, z * 1.0, 0.02));
    trailer.add(box(0.02, 0.09, 0.2, mat.ruecklicht, rear - 0.01, deck - 0.3, z * 1.08, 0.008));
  }
  for (let i = 0; i < 9; i++) trailer.add(box(0.07, 0.12, W - 0.2, mat.anthrazit, rear + 0.5 + i * 0.88, deck - 0.2, 0, 0.01));
  trailer.add(box(1.5, 0.12, 0.16, mat.anthrazit, rear + len + 0.65, 0.72, 0, 0.02));
  for (const z of [-1, 1]) {
    trailer.add(box(1.9, 0.34, 0.03, mat.lack, rear + 4.7, deck - 0.36, z * (W / 2 - 0.02), 0.01));
    const sign = logo(1.5);
    sign.position.set(rear + 4.7, deck - 0.36, z * (W / 2 + 0.002));
    if (z < 0) sign.rotation.y = Math.PI;
    trailer.add(sign);
  }
  const rampLength = 2.85;
  const rampPivots = [-1, 1].map((z) => {
    const p = new THREE.Group();
    p.position.set(rear, deck - 0.04, z * 0.82);
    p.add(box(rampLength, 0.1, 0.72, mat.alu, -rampLength / 2, 0, 0, 0.02));
    for (let i = 0; i < 9; i++) p.add(box(0.06, 0.05, 0.72, mat.anthrazit, -0.2 - i * 0.3, 0.06, 0, 0.005));
    trailer.add(p);
    return p;
  });
  const down = Math.asin((deck - 0.04) / rampLength);
  const ramps = (k: number) => rampPivots.forEach((p) => (p.rotation.z = THREE.MathUtils.lerp(-rad(98), down, k)));
  ramps(0);

  compact(root);
  const roll = (d: number) => {
    truck.roll(d);
    wheels.forEach((wh) => (wh.rotation.z = -d / tr));
  };
  const work = (t: number) => ramps(track([[0, 0], [0.4, 1], [0.65, 1], [1, 0]], t)[0]);
  return { root, roll, work, ramps, deck, rear, rampLength, foot: [0.65, 19, 4.2], length: 19.4, centre: -0.6, height: 4.0 };
}

export type ModelKey =
  | "minibagger" | "bagger" | "radbagger" | "kettenbagger" | "kipper" | "ladekran" | "tieflader";

export function createMachine(key: ModelKey): Machine {
  if (key === "kipper") return createTipper();
  if (key === "ladekran") return createCraneTruck();
  if (key === "tieflader") {
    const rig = createLowLoader();
    const load = createExcavator("mittel");
    load.pose(load.maxReach * 0.62, 1.15, -165, 0);
    load.root.rotation.y = Math.PI;
    load.root.position.set(rig.rear + 4.6, rig.deck, 0);
    rig.root.add(load.root);
    return rig;
  }
  return createExcavator(key);
}
