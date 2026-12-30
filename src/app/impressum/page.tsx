import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum und rechtliche Informationen der Schratter Erdbau GmbH.",
};

export default function ImpressumPage() {
  return (
    <>
      <PageHeader title="Impressum" />
      <section className="rahmen pb-[var(--abschnitt)]">
        <div>
          <div className="rechtstext">
            <h2>
              Angaben gemäß § 5 ECG
            </h2>

            <div>
              <div>
                <h3>
                  {company.name}
                </h3>
                <p>
                  {company.address.street}
                  <br />
                  {company.address.zip} {company.address.city}
                  <br />
                  {company.address.country}
                </p>
              </div>

              <div>
                <h3>Kontakt</h3>
                <p>
                  Telefon:{" "}
                  <a
                    href={`tel:${company.contact.phone.replace(/\s/g, "")}`}
                    className="link"
                  >
                    {company.contact.phone}
                  </a>
                  <br />
                  E-Mail:{" "}
                  <a
                    href={`mailto:${company.contact.email}`}
                    className="link"
                  >
                    {company.contact.email}
                  </a>
                </p>
              </div>

              <div>
                <h3>
                  Unternehmensgegenstand
                </h3>
                <p>{company.legal.trade}</p>
              </div>

              <div>
                <h3>
                  UID-Nummer
                </h3>
                <p>{company.legal.uid}</p>
              </div>

              <div>
                <h3>
                  Firmenbuchnummer
                </h3>
                <p>
                  FN {company.legal.fn}
                  <br />
                  {company.legal.court}
                </p>
              </div>

              <div>
                <h3>
                  Gewerbeberechtigung
                </h3>
                <p>
                  Gewerbeberechtigung laut WKO: {company.legal.trade}
                </p>
              </div>

              <div>
                <h3>
                  Aufsichtsbehörde
                </h3>
                <p>Bezirkshauptmannschaft Bruck-Mürzzuschlag</p>
              </div>

              <div>
                <h3>
                  Berufsrecht
                </h3>
                <p>
                  Gewerbeordnung:{" "}
                  <a
                    href="https://www.ris.bka.gv.at"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    www.ris.bka.gv.at
                  </a>
                </p>
              </div>

              <div>
                <h3>
                  Verbraucherstreitbeilegung
                </h3>
                <p>
                  Wir sind nicht bereit oder verpflichtet, an
                  Streitbeilegungsverfahren vor einer
                  Verbraucherschlichtungsstelle teilzunehmen.
                </p>
              </div>

              <div>
                <h3>
                  Haftung für Inhalte
                </h3>
                <p>
                  Als Diensteanbieter sind wir gemäß § 7 Abs.1 ECG für eigene
                  Inhalte auf diesen Seiten nach den allgemeinen Gesetzen
                  verantwortlich. Nach §§ 8 bis 10 ECG sind wir als
                  Diensteanbieter jedoch nicht verpflichtet, übermittelte oder
                  gespeicherte fremde Informationen zu überwachen oder nach
                  Umständen zu forschen, die auf eine rechtswidrige Tätigkeit
                  hinweisen.
                </p>
              </div>

              <div>
                <h3>
                  Haftung für Links
                </h3>
                <p>
                  Unser Angebot enthält Links zu externen Websites Dritter, auf
                  deren Inhalte wir keinen Einfluss haben. Deshalb können wir
                  für diese fremden Inhalte auch keine Gewähr übernehmen. Für
                  die Inhalte der verlinkten Seiten ist stets der jeweilige
                  Anbieter oder Betreiber der Seiten verantwortlich.
                </p>
              </div>

              <div>
                <h3>
                  Urheberrecht
                </h3>
                <p>
                  Die durch die Seitenbetreiber erstellten Inhalte und Werke auf
                  diesen Seiten unterliegen dem österreichischen Urheberrecht.
                  Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art
                  der Verwertung außerhalb der Grenzen des Urheberrechtes
                  bedürfen der schriftlichen Zustimmung des jeweiligen Autors
                  bzw. Erstellers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
