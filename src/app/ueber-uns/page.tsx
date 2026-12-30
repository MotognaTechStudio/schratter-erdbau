import type { Metadata } from "next";
import Image from "next/image";
import ContactStrip from "@/components/ContactStrip";
import PageHeader from "@/components/PageHeader";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "Betrieb",
  description:
    "Schratter Erdbau aus Kapfenberg: 1983 gegründet, seit 2010 geführt von Petra und Manfred Zerner.",
};

const history = [
  {
    year: String(company.founded),
    text: `${company.founders} gründen die Firma für Baggerarbeiten und Baustellenlogistik.`,
  },
  {
    year: "1990er",
    text: "Fuhrpark und Mannschaft wachsen, neue Leistungen kommen dazu.",
  },
  {
    year: String(company.currentManagement.since),
    text: `${company.currentManagement.names} übernehmen die Geschäftsführung.`,
  },
];

export default function UeberUnsPage() {
  return (
    <>
      <PageHeader title="Ein Familienbetrieb in zweiter Generation">
        Bei uns gilt Handschlagqualität: Was ausgemacht ist, das hält.
      </PageHeader>

      <div className="rahmen">
        <Image
          className="foto aspect-[3/2] md:aspect-[21/9]"
          src="/images/Schratter-images/Family.jpg"
          alt="LKW und Firmenfahrzeuge am Betriebsgelände in Kapfenberg"
          width={2048}
          height={1152}
          sizes="100vw"
          priority
        />
      </div>

      <section className="abschnitt rahmen geteilt">
        <h2>Geschichte</h2>
        <ul className="zeilen">
          {history.map((entry) => (
            <li key={entry.year} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline">
              <h3>{entry.year}</h3>
              <p>{entry.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-beton">
        <div className="abschnitt rahmen geteilt geteilt-bild">
          <Image
            className="foto aspect-[16/9]"
            src="/images/Schratter-images/team-arbeit.jpeg"
            alt="Betriebsgebäude mit Garagentoren und Blumen am Balkon"
            width={768}
            height={432}
            sizes="(min-width: 48rem) 58vw, 100vw"
          />
          <div>
            <h2>Zuhause in Kapfenberg</h2>
            <p className="mt-5">
              Vom {company.address.street} aus sind wir in der ganzen
              Obersteiermark unterwegs.
            </p>
          </div>
        </div>
      </section>

      <div className="border-t border-linie">
        <ContactStrip title="Lernen wir uns kennen" />
      </div>
    </>
  );
}
