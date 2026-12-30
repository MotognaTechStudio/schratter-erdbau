import Link from "next/link";
import Image from "next/image";
import PhotoGrid from "@/components/PhotoGrid";
import WeightScale from "@/components/WeightScale";
import { mailHref, phoneHref } from "@/content/company";
import { galleryImages } from "@/content/gallery";
import { jobs } from "@/content/jobs";
import { serviceGroups } from "@/content/services";

// Kipper am Berg, Ladekran, Ortszentrum, Aushub
const homePhotoIds = ["27", "29", "20", "22"];

export default function Home() {
  const homePhotos = homePhotoIds.flatMap(
    (id) => galleryImages.find((image) => image.id === id) ?? []
  );

  return (
    <>
      <section>
        <Image
          className="heldbild"
          src="/images/Schratter-images/Tieflader nutzlast 23to.jpeg"
          alt="Schratter Tieflader mit verladenem Kettenbagger, gezogen von einem Kipper mit Ladekran"
          width={2048}
          height={1152}
          sizes="100vw"
          priority
        />
        <div className="balken">
          <div className="heldtext rahmen">
            <h1>Transport und Erdbau aus Kapfenberg</h1>
            <div>
              <p>
                Wir führen Maschinen und Material, heben Keller aus und legen
                Außenanlagen an. In der Obersteiermark, seit 1983.
              </p>
              <div className="aktionen mt-5">
                <a className="btn btn-weiss" href={phoneHref}>
                  Jetzt anrufen
                </a>
                <a className="btn btn-linie" href={mailHref}>
                  Anfrage per E-Mail
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="abschnitt rahmen sparten">
        {serviceGroups.map((group) => (
          <div key={group.id}>
            <Image
              className="foto aspect-[3/2]"
              src={group.image}
              alt={group.imageAlt}
              width={1024}
              height={683}
              sizes="(min-width: 48rem) 50vw, 100vw"
            />
            <h2>{group.title}</h2>
            <ul>
              {group.services.map((service) => (
                <li key={service.id}>
                  <Link href={`/leistungen#${service.id}`}>
                    <h3>{service.title}</h3>
                    {service.value && <b>{service.value}</b>}
                    <span className="klein leise">{service.short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="bg-beton">
        <div className="abschnitt rahmen geteilt">
          <div>
            <h2>Der passende Bagger für jede Baustelle</h2>
            <p className="mt-5 mb-6 max-w-[36ch]">
              Vom schmalen Gartenzugang bis zum großen Aushub. Dazu Walze,
              Dumper, Rüttelplatte und Stampfer.
            </p>
            <Link className="link" href="/fuhrpark">
              Ganzen Fuhrpark ansehen
            </Link>
          </div>
          <WeightScale />
        </div>
      </section>

      <section className="abschnitt rahmen">
        <h2 className="mb-10">Von unseren Baustellen</h2>
        <PhotoGrid images={homePhotos} layout="versetzt" />
        <p className="mt-8">
          <Link className="link" href="/galerie">
            Alle Fotos ansehen
          </Link>
        </p>
      </section>

      <section className="bg-beton">
        <div className="abschnitt rahmen geteilt geteilt-bild">
          <Image
            className="foto aspect-[3/2]"
            src="/images/Schratter-images/Family.jpg"
            alt="Fuhrpark am Betriebsgelände in Kapfenberg"
            width={2048}
            height={1152}
            sizes="(min-width: 48rem) 58vw, 100vw"
          />
          <div>
            <h2>Ein Familienbetrieb in zweiter Generation</h2>
            <p className="mt-5 mb-6">
              Hugo und Brigitte Schratter haben die Firma 1983 gegründet. Seit
              2010 führen sie Petra und Manfred Zerner.
            </p>
            <Link className="link" href="/ueber-uns">
              Mehr über den Betrieb
            </Link>
          </div>
        </div>
      </section>

      <section className="abschnitt rahmen geteilt">
        <h2>Wir suchen Fahrer/innen</h2>
        <ul className="zeilen">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link className="stelle" href={`/jobs#${job.id}`}>
                <h3>{job.title}</h3>
                <span className="leise">{job.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
