import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description: "Datenschutzerklärung der Schratter Erdbau GmbH.",
};

export default function DatenschutzPage() {
  return (
    <>
      <PageHeader title={"Datenschutz\u00ADerklärung"} />
      <section className="rahmen pb-[var(--abschnitt)]">
        <div>
          <div className="rechtstext">
            <div>
              <h2>
                1. Datenschutz auf einen Blick
              </h2>
              <h3>
                Allgemeine Hinweise
              </h3>
              <p>
                Die folgenden Hinweise geben einen einfachen Überblick darüber,
                was mit Ihren personenbezogenen Daten passiert, wenn Sie diese
                Website besuchen. Personenbezogene Daten sind alle Daten, mit
                denen Sie persönlich identifiziert werden können.
              </p>
            </div>

            <div>
              <h2>
                2. Verantwortliche Stelle
              </h2>
              <p>
                Die verantwortliche Stelle für die Datenverarbeitung auf dieser
                Website ist:
              </p>
              <p>
                <strong>{company.name}</strong>
                <br />
                {company.address.street}
                <br />
                {company.address.zip} {company.address.city}
                <br />
                {company.address.country}
              </p>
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
              <h2>
                3. Datenerfassung auf dieser Website
              </h2>

              <h3>
                Wer ist verantwortlich für die Datenerfassung?
              </h3>
              <p>
                Die Datenverarbeitung auf dieser Website erfolgt durch den
                Websitebetreiber. Dessen Kontaktdaten können Sie dem Abschnitt
                „Verantwortliche Stelle" entnehmen.
              </p>

              <h3>
                Wie erfassen wir Ihre Daten?
              </h3>
              <p>
                Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese
                mitteilen. Hierbei kann es sich z.B. um Daten handeln, die Sie
                uns per E-Mail oder Telefon mitteilen. Andere Daten werden automatisch
                oder nach Ihrer Einwilligung beim Besuch der Website durch
                unsere IT-Systeme erfasst. Das sind vor allem technische Daten
                (z.B. Internetbrowser, Betriebssystem oder Uhrzeit des
                Seitenaufrufs).
              </p>

              <h3>
                Wofür nutzen wir Ihre Daten?
              </h3>
              <p>
                Ein Teil der Daten wird erhoben, um eine fehlerfreie
                Bereitstellung der Website zu gewährleisten. Andere Daten können
                zur Analyse Ihres Nutzerverhaltens verwendet werden.
              </p>

              <h3>
                Welche Rechte haben Sie bezüglich Ihrer Daten?
              </h3>
              <p>
                Sie haben jederzeit das Recht, unentgeltlich Auskunft über
                Herkunft, Empfänger und Zweck Ihrer gespeicherten
                personenbezogenen Daten zu erhalten. Sie haben außerdem ein
                Recht, die Berichtigung oder Löschung dieser Daten zu verlangen.
                Wenn Sie eine Einwilligung zur Datenverarbeitung erteilt haben,
                können Sie diese Einwilligung jederzeit für die Zukunft
                widerrufen.
              </p>
            </div>

            <div>
              <h2>
                4. Hosting
              </h2>
              <p>
                Wir hosten die Inhalte unserer Website bei folgendem Anbieter:
                Die Server des Hosters befinden sich in der EU. Die Erfassung
                dieser Daten erfolgt automatisch. Die Rechtsgrundlage für die
                Datenverarbeitung ist Art. 6 Abs. 1 lit. f DSGVO.
              </p>
            </div>

            <div>
              <h2>
                5. Wie lange speichern wir Ihre Daten?
              </h2>
              <p>
                Sofern innerhalb dieser Datenschutzerklärung keine speziellere
                Speicherdauer genannt wurde, verbleiben Ihre personenbezogenen
                Daten bei uns, bis der Zweck für die Datenverarbeitung entfällt.
                Wenn Sie ein berechtigtes Löschverlangen geltend machen oder
                eine Einwilligung zur Datenverarbeitung widerrufen, werden Ihre
                Daten gelöscht, sofern wir keine anderen rechtlich zulässigen
                Gründe für die Speicherung Ihrer personenbezogenen Daten haben.
              </p>
            </div>

            <div>
              <h2>
                6. Ihre Rechte
              </h2>
              <p>Sie haben das Recht:</p>
              <ul className="punkte">
                <li>
                  Auskunft über Ihre bei uns gespeicherten personenbezogenen
                  Daten zu erhalten
                </li>
                <li>Berichtigung unrichtiger personenbezogener Daten zu verlangen</li>
                <li>Löschung Ihrer bei uns gespeicherten Daten zu verlangen</li>
                <li>
                  Einschränkung der Datenverarbeitung zu verlangen
                </li>
                <li>
                  Widerspruch gegen die Verarbeitung Ihrer Daten einzulegen
                </li>
                <li>
                  Ihre Daten in einem strukturierten, gängigen und
                  maschinenlesbaren Format zu erhalten
                </li>
              </ul>
            </div>

            <div>
              <h2>
                7. Cookies
              </h2>
              <p>
                Unsere Website verwendet keine Cookies zu Tracking- oder
                Werbezwecken. Es werden lediglich technisch notwendige Cookies
                verwendet, die für den Betrieb der Website erforderlich sind.
              </p>
            </div>

            <div>
              <h2>
                8. Analyse-Tools
              </h2>
              <p>
                Auf dieser Website werden derzeit keine Analyse-Tools oder
                Tracking-Dienste verwendet.
              </p>
            </div>

            <div>
              <h2>
                9. Social Media
              </h2>
              <p>
                Auf unserer Website sind Links zu unseren Social-Media-Profilen
                vorhanden. Diese Links führen zu externen Websites, für deren
                Inhalte wir nicht verantwortlich sind. Bitte beachten Sie die
                Datenschutzerklärungen der jeweiligen Plattformen.
              </p>
            </div>

            <div>
              <h2>
                10. Änderungen dieser Datenschutzerklärung
              </h2>
              <p>
                Wir behalten uns vor, diese Datenschutzerklärung anzupassen,
                damit sie stets den aktuellen rechtlichen Anforderungen
                entspricht oder um Änderungen unserer Leistungen in der
                Datenschutzerklärung umzusetzen.
              </p>
              <p>Stand: Dezember 2024</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
