import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import { company, mailHref, mapsHref, phoneHref } from "@/content/company";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Schratter Erdbau GmbH, Pötschenweg 1, 8605 Kapfenberg. Telefon +43 664 20 50 460, office@schratter-erdbau.at.",
};

export default function KontaktPage() {
  return (
    <>
      <PageHeader title="Kontakt">
        Am schnellsten geht es am Telefon. Sagen Sie uns, was zu tun ist, wo die
        Baustelle liegt und wann es losgehen soll.
      </PageHeader>

      <section className="rahmen geteilt geteilt-bild pb-[var(--abschnitt)]">
        <Image
          className="foto aspect-[3/2]"
          src="/images/Schratter-images/4Achs kipper.jpeg"
          alt="Weißer Schratter-Kipper am Betriebsgelände"
          width={1200}
          height={1600}
          sizes="(min-width: 48rem) 58vw, 100vw"
          style={{ objectPosition: "50% 45%" }}
          priority
        />
        <ul className="zeilen">
          <li>
            <h2 className="feldname">Telefon</h2>
            <p className="text-h3 font-bold">
              <a className="hover:text-rot" href={phoneHref}>
                {company.contact.phone}
              </a>
            </p>
            <p>Ihre Ansprechpartnerin: {company.contact.contactPerson}</p>
          </li>
          <li>
            <h2 className="feldname">E-Mail</h2>
            <p className="text-lead font-bold">
              <a className="hover:text-rot" href={mailHref}>
                {company.contact.email}
              </a>
            </p>
          </li>
          <li>
            <h2 className="feldname">Adresse</h2>
            <p>
              {company.name}
              <br />
              {company.address.street}
              <br />
              {company.address.zip} {company.address.city}
            </p>
            <p className="mt-3">
              <a className="link" href={mapsHref} target="_blank" rel="noopener noreferrer">
                Route in Google Maps öffnen
              </a>
            </p>
          </li>
        </ul>
      </section>
    </>
  );
}
