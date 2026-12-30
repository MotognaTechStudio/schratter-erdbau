import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { mailHref, phoneHref } from "@/content/company";
import { contactPerson, jobs } from "@/content/jobs";

export const metadata: Metadata = {
  title: "Jobs",
  description:
    "Schratter Erdbau in Kapfenberg sucht LKW-Fahrer/innen, auch mit Ladekran, und Bagger-Fahrer/innen.",
};

export default function JobsPage() {
  return (
    <>
      <PageHeader title="Wir suchen Fahrer/innen">
        Für unsere LKW und Bagger im Bezirk Bruck an der Mur. Rufen Sie{" "}
        {contactPerson.name} an und vereinbaren Sie einen Termin:{" "}
        <a className="link" href={phoneHref}>
          {contactPerson.phone}
        </a>
      </PageHeader>

      <div className="rahmen pb-[var(--abschnitt)]">
        {jobs.map((job) => (
          <article
            key={job.id}
            id={job.id}
            className="geteilt border-t border-linie py-[clamp(2.5rem,5vw,4.5rem)]"
          >
            <div>
              <h2>{job.title}</h2>
              <p className="mt-3">
                {job.type}, {job.location}
              </p>
            </div>
            <div>
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <h3>Das brauchen Sie</h3>
                  <ul className="punkte mt-3">
                    {job.requirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Das bieten wir</h3>
                  <ul className="punkte mt-3">
                    {job.benefits.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="aktionen mt-8">
                <a className="btn" href={phoneHref}>
                  Jetzt anrufen
                </a>
                <a
                  className="btn btn-linie"
                  href={`${mailHref}?subject=${encodeURIComponent(`Bewerbung: ${job.title}`)}`}
                >
                  Per E-Mail bewerben
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
