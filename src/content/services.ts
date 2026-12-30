export interface Service {
  id: string;
  title: string;
  short: string;
  /** Dato técnico para la lista de portada. */
  value?: string;
  features: string[];
  image: string;
  imageAlt: string;
}

export interface ServiceGroup {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  services: Service[];
}

const foto = (file: string) => `/images/Schratter-images/${file}`;

export const serviceGroups: ServiceGroup[] = [
  {
    id: "transport",
    title: "Transport",
    image: foto("schotter-lieferung.jpg"),
    imageAlt: "Drei weiße MAN-Kipper mit Schratter-Schriftzug am Betriebsgelände",
    services: [
      {
        id: "baustellen-transporte",
        title: "Baustellen-Transporte",
        short: "Zu- und Abtransport mit Kipper",
        features: ["Kipper-Transporte", "Materiallieferung", "Termingerechte Zustellung"],
        image: foto("Baustelle19.jpeg"),
        imageAlt: "Drei Schratter-Kipper hintereinander auf einer Bergstraße",
      },
      {
        id: "tieflader-transporte",
        title: "Tieflader-Transporte",
        short: "Baumaschinen und Geräte",
        value: "bis 23 t",
        features: [
          "Tieflader bis 23 t Nutzlast",
          "3-Achs-Rampenwagen bis 14 t Nutzlast",
          "Überbreite möglich",
        ],
        image: foto("Lkw3.jpeg"),
        imageAlt: "Kettenbagger auf dem Tieflader",
      },
      {
        id: "kranarbeiten",
        title: "Kranarbeiten",
        short: "Heben und Versetzen mit dem Ladekran",
        features: ["Ladekran-Arbeiten", "Versetzarbeiten", "Montagearbeiten"],
        image: foto("Kranwagen.jpeg"),
        imageAlt: "Schratter-LKW mit ausgefahrenem Ladekran in einem Innenhof",
      },
      {
        id: "schotter-humus",
        title: "Schotter und Humus",
        short: "Lieferung frei Baustelle",
        features: ["Schotter in verschiedenen Körnungen", "Humus", "Andere Schüttgüter"],
        image: foto("Baustelle14.jpeg"),
        imageAlt: "Geliefertes Schüttgut neben einem Haus, dahinter ein Schratter-LKW mit Greifer",
      },
    ],
  },
  {
    id: "erdbau",
    title: "Erdbau",
    image: foto("Baustelle17.jpeg"),
    imageAlt: "Baustelle mit Kettenbagger, Dumper und Minibagger",
    services: [
      {
        id: "baggerarbeiten",
        title: "Baggerarbeiten",
        short: "Vom Minibagger bis zum Kettenbagger",
        value: "1,8 bis 23 t",
        features: ["Minibagger ab 1,8 t", "Radbagger mit 8,5 t", "Kettenbagger bis 23 t"],
        image: foto("radbagger-8-5t.jpeg"),
        imageAlt: "Radbagger beim Aushub vor Einfamilienhäusern",
      },
      {
        id: "kelleraushub",
        title: "Kelleraushub",
        short: "Aushub für Keller und Fundamente",
        features: ["Aushub", "Abtransport des Materials", "Verfüllung"],
        image: foto("Baustelle13.jpeg"),
        imageAlt: "Kettenbagger beim Aushub einer Baugrube",
      },
      {
        id: "aussenanlagen",
        title: "Außenanlagen",
        short: "Gelände, Entwässerung, Vorarbeiten für Pflaster",
        features: ["Geländemodellierung", "Vorarbeiten für Pflaster", "Entwässerung"],
        image: foto("aussenanlagen-steinmauer.jpg"),
        imageAlt: "Steinmauer mit Stufen aus großen Steinen",
      },
    ],
  },
];
