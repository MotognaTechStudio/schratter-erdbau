import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createOcclusion } from "./occlusion";

/** Piezas comunes. Unidades en metros; +x es hacia delante, +y hacia arriba. */

const paint = (color: string) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.12 });
const std = (color: string, roughness: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export const mat = {
  lack: paint("#e9e9e6"),
  // Más oscuro que #B8161A: con la luz de la escena se ve como el rojo de marca.
  rot: paint("#a30d12"),
  anthrazit: std("#33373b", 0.55),
  schwarz: std("#17191b", 0.5),
  gummi: std("#1c1d1f", 0.88),
  glas: new THREE.MeshPhysicalMaterial({ color: "#141e23", roughness: 0.04, metalness: 0.35, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.02 }),
  scheibe: new THREE.MeshPhysicalMaterial({
    color: "#20343a", roughness: 0.03, transparent: true, opacity: 0.38, clearcoat: 1, depthWrite: false,
  }),
  alu: std("#b4b9bb", 0.36, 0.65),
  stahl: std("#8f9699", 0.45, 0.6),
  chrom: std("#eceff0", 0.12, 1),
  holz: std("#7d6a53", 0.9),
  licht: new THREE.MeshStandardMaterial({ color: "#f08a12", roughness: 0.25, emissive: "#b35a00", emissiveIntensity: 0.55 }),
  scheinwerfer: new THREE.MeshPhysicalMaterial({ color: "#f4f8fa", roughness: 0.08, clearcoat: 1, emissive: "#dfe9f0", emissiveIntensity: 0.35 }),
  ruecklicht: new THREE.MeshPhysicalMaterial({ color: "#8e0a0d", roughness: 0.15, clearcoat: 1, emissive: "#5c0305", emissiveIntensity: 0.6 }),
  erde: new THREE.MeshStandardMaterial({ color: "#6b4d35", roughness: 1, flatShading: true }),
};

type Mat = THREE.Material;
type P = [number, number];

function mesh(geometry: THREE.BufferGeometry, material: Mat) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Caja redondeada: tamaño, material, centro. */
export function box(l: number, h: number, w: number, material: Mat, x = 0, y = 0, z = 0, r = 0.03) {
  const m = mesh(new RoundedBoxGeometry(l, h, w, 2, Math.min(r, l / 2.01, h / 2.01, w / 2.01)), material);
  m.position.set(x, y, z);
  return m;
}

/** Perfil lateral extruido a lo ancho y centrado en z. */
export function profile(points: P[], w: number, material: Mat, bevel = 0.02) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return extrude(shape, w, material, bevel);
}

export function extrude(shape: THREE.Shape, w: number, material: Mat, bevel = 0.02, segments = 3) {
  const depth = Math.max(w - bevel * 2, 0.005);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: segments,
    curveSegments: 14,
  });
  g.translate(0, 0, -depth / 2);
  // Suaviza los biseles y conserva las aristas vivas
  return mesh(toCreasedNormals(g, 0.55), material);
}

/** Cilindro con el eje en z. */
export function disc(r: number, w: number, material: Mat, x = 0, y = 0, z = 0, seg = 28) {
  const g = new THREE.CylinderGeometry(r, r, w, seg);
  g.rotateX(Math.PI / 2);
  const m = mesh(g, material);
  m.position.set(x, y, z);
  return m;
}

/** Brazo curvo de sección variable, de (0,0) a (length,0). */
export function arm(length: number, hump: number, thick: [number, number, number], w: number, material: Mat, from = 0) {
  const n = 18;
  const top: P[] = [];
  const bottom: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = from + (length - from) * t;
    const y = hump * 4 * t * (1 - t) * (1.25 - 0.5 * t);
    const h = t < 0.42
      ? THREE.MathUtils.lerp(thick[0], thick[1], t / 0.42)
      : THREE.MathUtils.lerp(thick[1], thick[2], (t - 0.42) / 0.58);
    top.push([x, y + h / 2]);
    bottom.unshift([x, y - h / 2]);
  }
  return profile([...top, ...bottom], w, material, 0.015);
}

/** Manguera, barandilla o tubo que pasa por los puntos dados. */
export function tube(points: [number, number, number][], r: number, material: Mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2);
  return mesh(new THREE.TubeGeometry(curve, points.length * 8, r, 8), material);
}

/** Marca una pieza que se mueve o se oculta sola, para que compact() no la funda. */
export function live<T extends THREE.Object3D>(o: T): T {
  o.userData.live = true;
  return o;
}

/** Funde las piezas fijas de cada grupo por material: mucho menos trabajo para el móvil. */
export function compact(root: THREE.Object3D) {
  for (const child of [...root.children]) if (child.children.length) compact(child);
  const byMaterial = new Map<THREE.Material, THREE.Mesh[]>();
  for (const child of root.children) {
    if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh) continue;
    if (child.children.length || child.userData.live) continue;
    const m = child.material as THREE.Material;
    byMaterial.set(m, [...(byMaterial.get(m) ?? []), child]);
  }
  byMaterial.forEach((list, material) => {
    if (list.length < 2) return;
    const parts = list.map((m) => {
      m.updateMatrix();
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      for (const name of Object.keys(g.attributes))
        if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      g.clearGroups();
      return g;
    });
    const merged = mesh(mergeGeometries(parts), material);
    list.forEach((m) => {
      m.removeFromParent();
      m.geometry.dispose();
    });
    parts.forEach((g) => g.dispose());
    root.add(merged);
  });
  return root;
}

const lathe = (points: P[], material: Mat, seg = 40) => {
  const g = new THREE.LatheGeometry(points.map(([a, b]) => new THREE.Vector2(a, b)), seg);
  g.rotateX(Math.PI / 2);
  return mesh(toCreasedNormals(g, 0.6), material);
};

/** Rueda de obra: neumático con tacos, llanta hundida, tuercas y buje. */
export function wheel(r: number, w: number, hub: Mat = mat.alu) {
  const g = new THREE.Group();
  const s = w / 2;
  g.add(
    lathe(
      [
        [r * 0.56, -s * 0.8], [r * 0.6, -s * 0.94], [r * 0.76, -s], [r * 0.9, -s * 0.94], [r * 0.955, -s * 0.78],
        [r * 0.965, 0], [r * 0.955, s * 0.78], [r * 0.9, s * 0.94], [r * 0.76, s], [r * 0.6, s * 0.94], [r * 0.56, s * 0.8],
      ],
      mat.gummi
    )
  );
  // Tacos alternos a cada lado y nervio central
  const n = 26;
  const lugs = new THREE.InstancedMesh(new RoundedBoxGeometry(r * 0.13, r * 0.07, w * 0.4, 1, 0.008), mat.gummi, n * 2);
  const d = new THREE.Object3D();
  for (let i = 0; i < n * 2; i++) {
    const side = i % 2 ? 1 : -1;
    const a = (i / (n * 2)) * Math.PI * 2;
    d.position.set(Math.cos(a) * r * 0.965, Math.sin(a) * r * 0.965, side * w * 0.25);
    d.rotation.set(0, 0, a - Math.PI / 2);
    d.rotateY(side * 0.3);
    d.updateMatrix();
    lugs.setMatrixAt(i, d.matrix);
  }
  lugs.castShadow = lugs.receiveShadow = true;
  g.add(lugs);
  for (const side of [-1, 1]) {
    const rim: P[] = [
      [r * 0.6, s * 0.93], [r * 0.57, s * 0.97], [r * 0.54, s * 0.88], [r * 0.5, s * 0.5],
      [r * 0.43, s * 0.34], [r * 0.33, s * 0.42], [r * 0.24, s * 0.44], [r * 0.23, s * 0.8], [r * 0.18, s * 0.9], [0.001, s * 0.92],
    ];
    const face = lathe(side > 0 ? rim : rim.map(([a, b]) => [a, -b] as P).reverse(), hub);
    g.add(face);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.add(disc(r * 0.032, w * 0.05, mat.chrom, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, side * s * 0.46, 6));
      const b = a + Math.PI / 10;
      g.add(disc(r * 0.05, w * 0.03, mat.schwarz, Math.cos(b) * r * 0.455, Math.sin(b) * r * 0.455, side * s * 0.42, 12));
    }
  }
  return g;
}

/** Cilindro hidráulico entre dos puntos de piezas que se mueven. */
export class Ram {
  private barrel: THREE.Mesh;
  private rod: THREE.Mesh;
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private dir = new THREE.Vector3();
  private static up = new THREE.Vector3(0, 1, 0);

  constructor(
    private root: THREE.Object3D,
    private from: [THREE.Object3D, THREE.Vector3],
    private to: [THREE.Object3D, THREE.Vector3],
    r: number,
    private barrelLength: number,
    body: Mat = mat.anthrazit
  ) {
    const barrel = new THREE.CylinderGeometry(r, r, 1, 14).translate(0, 0.5, 0);
    const rod = new THREE.CylinderGeometry(r * 0.55, r * 0.55, 1, 12).translate(0, 0.5, 0);
    this.barrel = live(mesh(barrel, body));
    this.rod = live(mesh(rod, body === mat.schwarz ? body : mat.chrom));
    this.barrel.scale.y = barrelLength;
    root.add(this.barrel, this.rod);
  }

  update() {
    this.a.copy(this.from[1]);
    this.b.copy(this.to[1]);
    this.root.worldToLocal(this.from[0].localToWorld(this.a));
    this.root.worldToLocal(this.to[0].localToWorld(this.b));
    this.dir.subVectors(this.b, this.a);
    const length = this.dir.length();
    this.dir.normalize();
    for (const m of [this.barrel, this.rod]) {
      m.position.copy(this.a);
      m.quaternion.setFromUnitVectors(Ram.up, this.dir);
    }
    this.rod.scale.y = length;
    this.barrel.scale.y = Math.min(this.barrelLength, length * 0.92);
  }
}

let logoTexture: THREE.Texture | null = null;
const LOGO_RATIO = 349 / 57;

/** Rótulo SCHRATTER original sobre placa blanca, mirando a +z. */
export function logo(width: number) {
  if (!logoTexture) {
    logoTexture = new THREE.TextureLoader().load("/images/logo-icon/Schratter-logo-text.png", () =>
      logoListeners.forEach((fn) => fn())
    );
    logoTexture.colorSpace = THREE.SRGBColorSpace;
    logoTexture.anisotropy = 8;
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width / LOGO_RATIO),
    new THREE.MeshStandardMaterial({ map: logoTexture, transparent: true, alphaTest: 0.3, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  return live(m);
}

/** Rótulo de texto pintado, mirando a +z. */
export function lettering(text: string, width: number, color: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = `italic 800 104px ${getComputedStyle(document.body).fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 512, 68, 1010);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return live(
    new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / 8),
      new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })
    )
  );
}
const logoListeners = new Set<() => void>();

/** Terrón irregular, siempre igual para la misma semilla. */
export function soil(r: number, seed = 1, flat = 0.6) {
  const g = new THREE.IcosahedronGeometry(r, 3);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin(v.x * 7 / r + seed) * Math.cos(v.z * 6 / r + seed * 2) * Math.sin(v.y * 5 / r + seed * 3);
    v.multiplyScalar(1 + n * 0.16);
    pos.setXYZ(i, v.x, v.y * flat, v.z);
  }
  g.computeVertexNormals();
  return live(mesh(g, mat.erde));
}

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const ease = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
/** Avance suavizado de p dentro del tramo [a, b]. */
export const span = (p: number, a: number, b: number) => ease((p - a) / (b - a));

/** Interpola filas [t, ...valores] ordenadas por t. */
export function track(rows: number[][], t: number): number[] {
  if (t <= rows[0][0]) return rows[0].slice(1);
  for (let i = 1; i < rows.length; i++) {
    if (t <= rows[i][0]) {
      const a = rows[i - 1];
      const b = rows[i];
      const k = ease((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
    }
  }
  return rows[rows.length - 1].slice(1);
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  render: () => void;
  resize: () => void;
  dispose: () => void;
}

/** Cielo cubierto con paneles de luz: da los reflejos de la laca y del cristal. */
function skyEnvironment() {
  const env = new THREE.Scene();
  const g = new THREE.SphereGeometry(50, 48, 32);
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const stops: [number, string][] = [
    [-1, "#6f6b64"], [-0.08, "#8d8a83"], [-0.02, "#5d6664"], [0.05, "#aebbc2"], [0.4, "#dfe8ee"], [1, "#ffffff"],
  ];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    let k = 1;
    while (k < stops.length - 1 && y > stops[k][0]) k++;
    const [y0, a] = stops[k - 1];
    const [y1, b] = stops[k];
    c.set(a).lerp(new THREE.Color(b), clamp01((y - y0) / (y1 - y0)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  env.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(14, 26, 20, 26, 10, 5);
  panel(-30, 14, 10, 8, 22, 3);
  panel(0, 18, -34, 40, 8, 2.5);
  return env;
}

export function createStage(canvas: HTMLCanvasElement, shadowRange: number): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(skyEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;

  const sun = new THREE.DirectionalLight("#fff6e8", 2.3);
  sun.position.set(shadowRange * 0.45, shadowRange * 1.1, shadowRange * 0.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  const c = sun.shadow.camera;
  c.left = c.bottom = -shadowRange;
  c.right = c.top = shadowRange;
  c.far = shadowRange * 4;
  scene.add(sun, new THREE.HemisphereLight("#eef4f8", "#b9b2a6", 0.35));

  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 400);

  // Oclusión ambiental solo en ordenador; si el equipo no llega, se apaga sola.
  let occlusion = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ? createOcclusion(renderer, scene, camera)
    : null;

  let lastRender = 0;
  let slow = 0;
  const render = () => {
    const now = performance.now();
    const gap = now - lastRender;
    lastRender = now;
    if (gap < 200) slow = Math.max(0, slow + (gap > 26 ? 1 : -1));
    if (slow > 25) {
      slow = 0;
      if (occlusion) {
        occlusion.dispose();
        occlusion = null;
      } else if (renderer.getPixelRatio() > 1) {
        renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.5));
      }
      resize();
    }
    if (occlusion) occlusion.render();
    else renderer.render(scene, camera);
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    occlusion?.resize(canvas.width, canvas.height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  logoListeners.add(render);

  return {
    scene,
    camera,
    render,
    resize,
    dispose() {
      logoListeners.delete(render);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      occlusion?.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
