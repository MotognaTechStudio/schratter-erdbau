import * as THREE from "three";
import { box, clamp01, createStage, ease, mat, soil, span, track } from "./kit";
import { createExcavator, createLowLoader, createTipper } from "./machines";

/**
 * La escena depende solo del avance p (0 a 1), así que se puede recorrer
 * hacia delante y hacia atrás con el scroll.
 *
 * 0,00-0,36  llega el Tieflader y baja la excavadora
 * 0,36-0,66  excava
 * 0,66-1,00  carga el Kipper y se lleva la tierra
 */
export const STORY_STEPS = [0, 0.37, 0.66];

const PIT_FROM = -12.4;
const PIT_TO = -7.6;
const PIT_DEPTH = 2.1;
const DIGGER_X = -5.2;
const HALF_TRACK = 1.55;

// Ciclos de excavación: inicio, fin y si descarga en el camión
const DIGS: [number, number][] = [
  [0.4, 0.49],
  [0.49, 0.58],
  [0.62, 0.7],
  [0.7, 0.78],
  [0.78, 0.86],
];

export function createStory(canvas: HTMLCanvasElement) {
  const stage = createStage(canvas, 22);
  const { scene, camera } = stage;

  /* Terreno cortado: se ve la grava y la tierra de debajo */
  const Z = 9;
  const FRONT = 3.4;
  const zc = FRONT - Z / 2;
  const deep = new THREE.MeshStandardMaterial({ color: "#5c4330", roughness: 1 });
  const upperSoil = new THREE.MeshStandardMaterial({ color: "#7c5d43", roughness: 1 });
  const gravel = new THREE.MeshStandardMaterial({ color: "#b9b8b1", roughness: 1 });
  const slab = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, Z), m);
    s.position.set((x0 + x1) / 2, (y0 + y1) / 2, zc);
    s.receiveShadow = true;
    scene.add(s);
    return s;
  };
  for (const [a, b] of [[-90, PIT_FROM], [PIT_TO, 90]]) {
    slab(a, b, -0.22, 0, gravel);
    slab(a, b, -1.15, -0.22, upperSoil);
    slab(a, b, -18, -1.15, deep);
  }
  slab(PIT_FROM, PIT_TO, -18, -PIT_DEPTH - 0.02, deep);
  // Piedras en el corte
  for (let i = 0; i < 70; i++) {
    const x = -34 + ((i * 37.7) % 68);
    const y = -0.5 - ((i * 0.618) % 1) * 3.2;
    if (x > PIT_FROM - 0.3 && x < PIT_TO + 0.3 && y > -PIT_DEPTH - 0.3) continue;
    const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + ((i * 0.37) % 1) * 0.13, 1), gravel);
    stone.position.set(x, y, FRONT);
    stone.scale.z = 0.35;
    scene.add(stone);
  }

  // Terreno detrás del corte: cierra la zanja por el fondo
  const behind = new THREE.Mesh(new THREE.BoxGeometry(180, 6, 40), gravel);
  behind.position.set(0, -3.001, FRONT - Z - 20);
  behind.receiveShadow = true;
  scene.add(behind);
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(PIT_TO - PIT_FROM, PIT_DEPTH), upperSoil);
  backWall.position.set((PIT_FROM + PIT_TO) / 2, -0.22 - PIT_DEPTH / 2, FRONT - Z + 0.01);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Zanja: una superficie que baja y el corte frontal en tres capas
  const N = 72;
  const colX = (i: number) => PIT_FROM + (i / N) * (PIT_TO - PIT_FROM);
  const depthAt = (t: number) => PIT_DEPTH * Math.min(ease(t / 0.42), ease((1 - t) / 0.12));
  const strip = (m: THREE.Material) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    const index: number[] = [];
    for (let i = 0; i < N; i++) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setIndex(index);
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return g;
  };
  const surfaceGeo = strip(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
  surfaceGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3));
  const layers: [THREE.BufferGeometry, number, number][] = [
    [strip(gravel), -0.22, 0],
    [strip(upperSoil), -1.15, -0.22],
    [strip(deep), -PIT_DEPTH - 0.02, -1.15],
  ];
  const dig = (k: number) => {
    const pos = surfaceGeo.attributes.position;
    const col = surfaceGeo.attributes.color;
    for (let i = 0; i <= N; i++) {
      const h = -depthAt(i / N) * k;
      const c = (h > -0.22 ? gravel : h > -1.15 ? upperSoil : deep).color;
      pos.setXYZ(i * 2, colX(i), h, FRONT);
      pos.setXYZ(i * 2 + 1, colX(i), h, FRONT - Z);
      col.setXYZ(i * 2, c.r, c.g, c.b);
      col.setXYZ(i * 2 + 1, c.r, c.g, c.b);
      for (const [g, y0, y1] of layers) {
        // Abajo primero, para que la cara mire a la cámara
        g.attributes.position.setXYZ(i * 2, colX(i), y0, FRONT);
        g.attributes.position.setXYZ(i * 2 + 1, colX(i), Math.max(y0, Math.min(h, y1)), FRONT);
      }
    }
    for (const g of [surfaceGeo, ...layers.map((l) => l[0])]) {
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
    }
    col.needsUpdate = true;
  };

  /* Montes al fondo */
  const ridge = (z: number, scale: number, color: string, seed: number) => {
    const s = new THREE.Shape();
    s.moveTo(-150, -8);
    for (let i = 0; i <= 60; i++) {
      const x = -150 + i * 5;
      const y = (Math.sin(i * 0.52 + seed) * 0.5 + Math.sin(i * 0.23 + seed * 2.1) + Math.sin(i * 1.27 + seed) * 0.2 + 1.5) * scale;
      s.lineTo(x, y);
    }
    s.lineTo(150, -8);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    m.position.z = z;
    scene.add(m);
  };
  ridge(-75, 6.4, "#d6d9d8", 0.6);
  ridge(-50, 3.3, "#c5cac9", 3.4);

  /* Vehículos */
  const rig = createLowLoader();
  const digger = createExcavator("mittel");
  const tipper = createTipper();
  scene.add(rig.root, digger.root, tipper.root);
  digger.root.rotation.y = Math.PI;
  tipper.root.position.y = 0;
  const pile = soil(1.25, 8, 0.5);
  pile.position.set(-6.6, 0, -2.6);
  scene.add(pile);
  // Balizas de obra junto al corte
  for (const x of [PIT_FROM - 0.5, PIT_TO + 0.35]) {
    const post = box(0.06, 1.0, 0.06, mat.lack, x, 0.5, FRONT - 0.35, 0.01);
    post.add(box(0.07, 0.2, 0.07, mat.rot, 0, 0.32, 0, 0.01), box(0.07, 0.2, 0.07, mat.rot, 0, -0.08, 0, 0.01));
    scene.add(post);
  }

  const RIG_STOP = -rig.rear; // borde trasero del remolque en x = 0
  const deckX = 3.9;
  const rampRun = Math.sqrt(rig.rampLength ** 2 - rig.deck ** 2);
  const surface = (x: number) => (x >= 0 ? rig.deck : x <= -rampRun ? 0 : rig.deck * (1 + x / rampRun));

  const R = digger.maxReach;
  const B = digger.bucketLength;
  const carry = [R * 0.62, 1.15, -165, 0];

  const digPose = (t: number, depth: number, toTruck: boolean) => {
    const floor = -depth;
    const swing = toTruck ? 180 : 118;
    const dumpX = toTruck ? R * 0.68 : R * 0.6;
    const dumpY = toTruck ? 4.35 : 2.6;
    return track(
      [
        [0, R * 0.6, 2.4, -120, 0],
        [0.16, R * 0.86, floor + B * 1.35, -72, 0],
        [0.24, R * 0.84, floor + B * 0.95, -84, 0],
        [0.42, R * 0.52, floor + B * 0.85, -136, 0],
        [0.52, R * 0.5, 1.9, -184, 0],
        [0.7, dumpX, dumpY, -184, swing],
        [0.79, dumpX * 1.04, dumpY, -58, swing],
        [0.84, dumpX, dumpY, -70, swing],
        [1, R * 0.6, 2.4, -120, 0],
      ],
      t
    );
  };

  /* Cámara: x, altura, ancho visible, azimut, elevación */
  const shots = [
    [0, 3, 1.5, 23, -0.3, 0.15],
    [0.14, 5.2, 1.5, 21, -0.34, 0.15],
    [0.27, 0.5, 1.2, 15, -0.42, 0.17],
    [0.37, -5.5, 0.9, 16, -0.2, 0.16],
    [0.5, -7.4, 0.5, 13.5, -0.12, 0.17],
    [0.62, -4.2, 1.1, 18, 0.1, 0.17],
    [0.86, -2.2, 1.3, 18.5, 0.22, 0.17],
    [1, 2.5, 1.4, 23, 0.3, 0.14],
  ];

  let shown = -1;
  const update = (p: number) => {
    shown = p;

    // Tieflader
    const arrive = 1 - Math.pow(1 - clamp01((p + 0.045) / 0.195), 2.2);
    const leave = Math.pow(clamp01((p - 0.375) / 0.13), 2);
    const rigX = RIG_STOP - (1 - arrive) * 34 + leave * 48;
    rig.root.position.x = rigX;
    rig.roll(rigX);
    rig.ramps(span(p, 0.15, 0.2) - span(p, 0.34, 0.375));
    rig.root.visible = leave < 1;

    // Excavadora: sobre el remolque, baja y se coloca junto a la zanja
    const drive = span(p, 0.205, 0.345);
    const x = p < 0.205 ? deckX + rigX - RIG_STOP : THREE.MathUtils.lerp(deckX, DIGGER_X, drive);
    const front = drive > 0 ? surface(x - HALF_TRACK) : rig.deck;
    const back = drive > 0 ? surface(x + HALF_TRACK) : rig.deck;
    digger.root.position.set(x, (front + back) / 2, 0);
    // El modelo mira a -x, así que la inclinación se aplica en su propio eje
    digger.root.rotation.set(0, Math.PI, Math.atan2(front - back, HALF_TRACK * 2));
    digger.roll((deckX - x) * (p < 0.205 ? 0 : 1));

    // Excavación
    let done = 0;
    let pose = carry;
    let loaded = 0;
    let inTruck = 0;
    let onPile = 0;
    const perDig = 1 / DIGS.length;
    DIGS.forEach(([a, b], i) => {
      const t = (p - a) / (b - a);
      const toTruck = i > 1;
      if (t > 0) done += perDig * clamp01((t - 0.2) / 0.24);
      const drop = clamp01((t - 0.72) / 0.08);
      if (toTruck) inTruck += drop / 3;
      else onPile += drop / 2;
      if (t >= 0 && t < 1) {
        pose = digPose(t, PIT_DEPTH * Math.min(1, (i + 1) * perDig + 0.08), toTruck);
        loaded = t < 0.26 ? 0 : t < 0.44 ? (t - 0.26) / 0.18 : 1 - drop;
      } else if (t >= 1) {
        pose = [R * 0.6, 2.4, -120, 0];
      }
    });
    if (p < DIGS[0][0]) {
      const k = span(p, 0.35, DIGS[0][0]);
      pose = carry.map((v, i) => v + ([R * 0.6, 2.4, -120, 0][i] - v) * k);
    } else if (p > DIGS[4][1]) {
      const k = span(p, DIGS[4][1], 0.95);
      pose = pose.map((v, i) => v + ([R * 0.58, B * 1.3, -165, 0][i] - v) * k);
    }
    digger.pose(pose[0], pose[1], pose[2], pose[3]);
    digger.load(loaded);
    dig(done);
    pile.scale.setScalar(Math.max(onPile, 0.001));
    pile.visible = onPile > 0.01;

    // Kipper: entra marcha atrás y se va cargado
    const come = 1 - Math.pow(1 - clamp01((p - 0.5) / 0.13), 2.4);
    const go = Math.pow(clamp01((p - 0.865) / 0.135), 2);
    const tipX = 2.75 + (1 - come) * 34 + go * 26;
    tipper.root.position.x = tipX;
    tipper.roll(tipX);
    tipper.root.visible = p > 0.5;
    tipper.fill(inTruck);

    // Encuadre: en vertical se acerca, porque el ancho manda
    const [fx, fy, width, az, el] = track(shots, p);
    const portrait = camera.aspect < 1;
    const w = portrait ? Math.max(width * 0.62, 9.5) : width * 1.12;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = w / (2 * half * Math.min(camera.aspect, 1.9));
    // La máquina queda baja en el encuadre: arriba va el texto
    const y = fy + (w / camera.aspect) * (portrait ? 0.1 : 0.17);
    camera.position.set(fx + Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(fx, y, 0);
    // El sol acompaña al encuadre para que la sombra tenga detalle
    const sun = scene.children.find((o): o is THREE.DirectionalLight => o instanceof THREE.DirectionalLight);
    if (sun) {
      sun.position.set(fx + 9, 24, 15);
      sun.target.position.set(fx, 0, 0);
      sun.target.updateMatrixWorld();
    }
    stage.render();
  };

  const observer = new ResizeObserver(() => {
    stage.resize();
    if (shown >= 0) update(shown);
  });
  observer.observe(canvas);
  stage.resize();

  return {
    update,
    dispose() {
      observer.disconnect();
      stage.dispose();
    },
  };
}
