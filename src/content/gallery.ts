export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category: string;
}

export const galleryCategories = ["Baustelle", "Bagger", "Kran", "Transport", "Fuhrpark"];

// El orden es el de la página: primero obras, después máquinas y patio.
export const galleryImages: GalleryImage[] = [
  {
    id: "27",
    src: "/images/Schratter-images/Baustelle19.jpeg",
    alt: "Kipper im Einsatz am Berg",
    category: "Transport",
  },
  {
    id: "25",
    src: "/images/Schratter-images/Baustelle17.jpeg",
    alt: "Baustelle mit Kettenbagger, Dumper und Minibagger",
    category: "Baustelle",
  },
  {
    id: "19",
    src: "/images/Schratter-images/Baustelle10.jpeg",
    alt: "Ladekran und Hubschrauber am Berg",
    category: "Kran",
  },
  {
    id: "29",
    src: "/images/Schratter-images/Kranwagen.jpeg",
    alt: "Kranarbeiten im Innenhof",
    category: "Kran",
  },
  {
    id: "20",
    src: "/images/Schratter-images/Baustelle11.jpeg",
    alt: "Erdarbeiten im Ortszentrum",
    category: "Baustelle",
  },
  {
    id: "13",
    src: "/images/Schratter-images/Baustelle4.jpeg",
    alt: "Weg mit Vlies und Drainagerohr",
    category: "Baustelle",
  },
  {
    id: "22",
    src: "/images/Schratter-images/Baustelle13.jpeg",
    alt: "Kettenbagger bei Kelleraushub",
    category: "Baustelle",
  },
  {
    id: "12",
    src: "/images/Schratter-images/Baustelle3.jpeg",
    alt: "Leitungsbau im offenen Graben",
    category: "Baustelle",
  },
  {
    id: "28",
    src: "/images/Schratter-images/Baustelle20.jpeg",
    alt: "Radbagger belädt Kipper",
    category: "Bagger",
  },
  {
    id: "5",
    src: "/images/Schratter-images/bagger-arbeit.jpg",
    alt: "Kettenbagger beim Beladen eines Kippers",
    category: "Bagger",
  },
  {
    id: "17",
    src: "/images/Schratter-images/aussenanlagen-steinmauer.jpg",
    alt: "Steinmauer mit Stufen",
    category: "Baustelle",
  },
  {
    id: "7",
    src: "/images/Schratter-images/kran-arbeiten.jpg",
    alt: "LKW mit Ladekran im Einsatz",
    category: "Kran",
  },
  {
    id: "14",
    src: "/images/Schratter-images/Baustelle5.jpeg",
    alt: "Bagger und Kipper bei Erdarbeiten",
    category: "Baustelle",
  },
  {
    id: "2",
    src: "/images/Schratter-images/tieflader-transport.jpg",
    alt: "Tieflader mit Baumaschine",
    category: "Transport",
  },
  {
    id: "16",
    src: "/images/Schratter-images/Baustelle7.jpeg",
    alt: "Radlader und Kettenbagger im Einsatz",
    category: "Baustelle",
  },
  {
    id: "26",
    src: "/images/Schratter-images/Baustelle18.jpeg",
    alt: "Minibagger bei Fundamentarbeiten",
    category: "Baustelle",
  },
  {
    id: "23",
    src: "/images/Schratter-images/Baustelle14.jpeg",
    alt: "Materiallieferung mit dem Ladekran",
    category: "Kran",
  },
  {
    id: "21",
    src: "/images/Schratter-images/Baustelle12.jpeg",
    alt: "Radbagger bei Gartenarbeiten",
    category: "Baustelle",
  },
  {
    id: "15",
    src: "/images/Schratter-images/Baustelle6.jpeg",
    alt: "Minibagger und Walze bei Verdichtungsarbeiten",
    category: "Baustelle",
  },
  {
    id: "3",
    src: "/images/Schratter-images/mobilbagger-einsatz.jpg",
    alt: "LKW mit Ladekran und Minibagger im Einsatz",
    category: "Kran",
  },
  {
    id: "18",
    src: "/images/Schratter-images/Baustelle9.jpeg",
    alt: "Zwei Radbagger auf Baustelle",
    category: "Bagger",
  },
  {
    id: "11",
    src: "/images/Schratter-images/Baustelle2.jpeg",
    alt: "Kettenbagger und Radbagger bei Erdarbeiten",
    category: "Bagger",
  },
  {
    id: "24",
    src: "/images/Schratter-images/Baustelle16.jpeg",
    alt: "Abtransport von Fräsgut in einer Halle",
    category: "Transport",
  },
  {
    id: "6",
    src: "/images/Schratter-images/kelleraushub-projekt.jpg",
    alt: "Minibagger im Garten",
    category: "Bagger",
  },
  {
    id: "1",
    src: "/images/Schratter-images/schotter-lieferung.jpg",
    alt: "Drei MAN-Kipper am Betriebsgelände",
    category: "Fuhrpark",
  },
  {
    id: "9",
    src: "/images/Schratter-images/hero-baustelle.jpeg",
    alt: "Fuhrpark am Betriebsgelände",
    category: "Fuhrpark",
  },
  {
    id: "10",
    src: "/images/Schratter-images/team-arbeit.jpeg",
    alt: "Betriebsgebäude mit Garagen",
    category: "Fuhrpark",
  },
];
