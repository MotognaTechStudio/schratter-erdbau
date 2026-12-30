import { company, mailHref, phoneHref } from "@/content/company";

/** Cierre de las páginas interiores: qué hacer a continuación. */
export default function ContactStrip({ title }: { title: string }) {
  return (
    <section className="bg-beton">
      <div className="rahmen flex flex-wrap items-center justify-between gap-6 py-12">
        <div>
          <h2>{title}</h2>
          <p className="mt-2">
            {company.contact.contactPerson} ist Ihre Ansprechpartnerin.
          </p>
        </div>
        <div className="aktionen">
          <a className="btn" href={phoneHref}>
            Jetzt anrufen
          </a>
          <a className="btn btn-linie" href={mailHref}>
            Anfrage per E-Mail
          </a>
        </div>
      </div>
    </section>
  );
}
