import type { ModelKey } from "@/three/machines";

export interface FleetItem {
  id: string;
  name: string;
  /** Peso, carga útil u otro dato confirmado. */
  value?: string;
  use: string;
  category: "lkw" | "bagger" | "zubehoer";
  images: string[];
}

const foto = (file: string) => `/images/Schratter-images/${file}`;

export const fleetCategories: { id: FleetItem["category"]; title: string; description: string }[] = [
  { id: "lkw", title: "LKW und Anhänger", description: "Für Schüttgut, Maschinen und Kranarbeiten." },
  { id: "bagger", title: "Bagger", description: "Mit Rädern oder auf Ketten." },
  { id: "zubehoer", title: "Verdichten und Verteilen", description: "Für den Unterbau und das Material auf der Baustelle." },
];

// Una fila por tipo de máquina, no por foto.
export const fleetItems: FleetItem[] = [
  {
    id: "kipper-4achs",
    name: "4-Achs-Kipper",
    use: "Schüttguttransport",
    category: "lkw",
    images: [foto("4Achs kipper.jpeg")],
  },
  {
    id: "lkw-ladekran",
    name: "Kipper mit Ladekran",
    use: "Versetzarbeiten, Material- und Maschinentransport",
    category: "lkw",
    images: [foto("Kranwagen.jpeg"), foto("Lkw1.jpeg"), foto("Lkw2.jpeg")],
  },
  {
    id: "tieflader",
    name: "Tieflader",
    value: "23 t Nutzlast",
    use: "Maschinentransport mit niedriger Ladehöhe",
    category: "lkw",
    images: [foto("Tieflader nutzlast 23to.jpeg"), foto("Lkw3.jpeg")],
  },
  {
    id: "rampenwagen",
    name: "Rampenwagen",
    value: "14 t Nutzlast",
    use: "Maschinentransport",
    category: "lkw",
    images: [foto("Rampenwagen 14to nutzlast.jpeg")],
  },
  {
    id: "klein-transporte",
    name: "Anhänger für Kleintransporte",
    value: "bis 2,8 t",
    use: "Minibagger und kleine Lasten",
    category: "lkw",
    images: [foto("kleintransporte-2-8t.jpeg")],
  },
  {
    id: "minibagger-18",
    name: "Minibagger",
    value: "1,8 t",
    use: "Kleine Baustellen, enge Zugänge",
    category: "bagger",
    images: [foto("minibagger-1-8t.jpeg")],
  },
  {
    id: "bagger-6",
    name: "Bagger",
    value: "6 t",
    use: "Mittlere Arbeiten",
    category: "bagger",
    images: [foto("6to Bagger.jpeg")],
  },
  {
    id: "radbagger",
    name: "Radbagger",
    value: "8,5 t",
    use: "Straßentauglich",
    category: "bagger",
    images: [foto("radbagger-8-5t.jpeg"), foto("RadBagger.jpeg")],
  },
  {
    id: "kettenbagger",
    name: "Kettenbagger",
    value: "23 t",
    use: "Schwere Arbeiten",
    category: "bagger",
    images: [foto("23to Kettenbagger.jpeg")],
  },
  {
    id: "walze",
    name: "Walze",
    use: "Verdichtung, Asphaltarbeiten",
    category: "zubehoer",
    images: [foto("Walze.jpeg")],
  },
  {
    id: "dumper",
    name: "Dumper",
    use: "Materialtransport im Gelände",
    category: "zubehoer",
    images: [foto("Dumper.jpeg")],
  },
  {
    id: "ruettelplatte",
    name: "Rüttelplatte",
    value: "100 kg",
    use: "Verdichtung und Pflasterarbeiten, mit Gummimatte",
    category: "zubehoer",
    images: [foto("ruettelplatte-100kg.jpeg")],
  },
  {
    id: "stampfer",
    name: "Dieselstampfer",
    use: "Verdichtung in engen Bereichen",
    category: "zubehoer",
    images: [foto("Dieselstampfer.jpeg")],
  },
];

// Máquinas con modelo 3D, en el orden del selector.
export const modelMachines: {
  id: string;
  model: ModelKey;
  /** Se muestra si no hay peso ni carga útil confirmados. */
  label?: string;
  workLabel: string;
}[] = [
  { id: "minibagger-18", model: "minibagger", workLabel: "Graben lassen" },
  { id: "bagger-6", model: "bagger", workLabel: "Graben lassen" },
  { id: "radbagger", model: "radbagger", workLabel: "Graben lassen" },
  { id: "kettenbagger", model: "kettenbagger", workLabel: "Graben lassen" },
  { id: "kipper-4achs", model: "kipper", label: "Schüttgut", workLabel: "Kippen lassen" },
  { id: "lkw-ladekran", model: "ladekran", label: "Heben und liefern", workLabel: "Heben lassen" },
  { id: "tieflader", model: "tieflader", workLabel: "Rampen senken" },
];
