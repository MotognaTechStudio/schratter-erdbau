import type { Metadata } from "next";
import ContactStrip from "@/components/ContactStrip";
import FleetList from "@/components/FleetList";
import MachinePicker from "@/components/MachinePicker";
import PageHeader from "@/components/PageHeader";
import { fleetCategories, fleetItems } from "@/content/fleet";

export const metadata: Metadata = {
  title: "Fuhrpark",
  description:
    "Kipper, Tieflader bis 23 t Nutzlast, Ladekran, Bagger von 1,8 bis 23 t, Walze, Dumper und Rüttelplatte.",
};

export default function FuhrparkPage() {
  return (
    <>
      <PageHeader title="Fuhrpark">
        Bagger von 1,8 bis 23 t, dazu die LKW, die sie auf Ihre Baustelle
        bringen. Wählen Sie eine Maschine und drehen Sie sie.
      </PageHeader>

      <section className="bg-beton">
        <div className="rahmen py-[clamp(1.5rem,4vw,3rem)]">
          <h2 className="sr-only">Maschinen in 3D</h2>
          <MachinePicker start="tieflader" />
        </div>
      </section>

      <div className="abschnitt rahmen grid gap-[var(--abschnitt)]">
        {fleetCategories.map((category) => (
          <section key={category.id} id={category.id} className="geteilt">
            <div>
              <h2>{category.title}</h2>
              <p className="mt-4 max-w-[30ch]">{category.description}</p>
            </div>
            <FleetList items={fleetItems.filter((item) => item.category === category.id)} />
          </section>
        ))}
      </div>

      <ContactStrip title="Welche Maschine brauchen Sie?" />
    </>
  );
}
