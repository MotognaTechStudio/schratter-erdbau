import type { Metadata } from "next";
import Image from "next/image";
import ContactStrip from "@/components/ContactStrip";
import PageHeader from "@/components/PageHeader";
import { serviceGroups } from "@/content/services";

export const metadata: Metadata = {
  title: "Leistungen",
  description:
    "Baustellen- und Tieflader-Transporte, Kranarbeiten, Baggerarbeiten, Kelleraushub, Außenanlagen, Schotter und Humus in der Obersteiermark.",
};

export default function LeistungenPage() {
  return (
    <>
      <PageHeader title="Leistungen">
        Transport und Erdbau aus einer Hand: Wir bringen die Maschine, heben aus
        und führen das Material ab.
      </PageHeader>

      {serviceGroups.map((group) => (
        <section key={group.id} id={group.id} className="rahmen pb-[var(--abschnitt)]">
          <h2 className="mb-8">{group.title}</h2>
          {group.services.map((service) => (
            <article key={service.id} id={service.id} className="leistung">
              <Image
                className="foto"
                src={service.image}
                alt={service.imageAlt}
                width={960}
                height={640}
                sizes="(min-width: 48rem) 42vw, 100vw"
              />
              <div>
                <h3>{service.title}</h3>
                <p className="mt-2 text-lead">{service.short}</p>
                <ul className="punkte mt-5">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>
      ))}

      <ContactStrip title="Was steht bei Ihnen an?" />
    </>
  );
}
