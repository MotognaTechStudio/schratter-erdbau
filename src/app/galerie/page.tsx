import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PhotoGrid from "@/components/PhotoGrid";
import { galleryCategories, galleryImages } from "@/content/gallery";

export const metadata: Metadata = {
  title: "Baustellen",
  description:
    "Fotos von unseren Baustellen in der Obersteiermark: Erdarbeiten, Aushub, Kranarbeiten, Transporte und Maschinen.",
};

export default function GaleriePage() {
  return (
    <>
      <PageHeader title="Baustellen">
        Fotos aus unserer Arbeit, vom Hausgarten bis zum Berg.
      </PageHeader>
      <section className="rahmen pb-[var(--abschnitt)]">
        <PhotoGrid images={galleryImages} categories={galleryCategories} layout="drei" />
      </section>
    </>
  );
}
