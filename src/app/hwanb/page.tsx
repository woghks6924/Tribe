import { prisma } from "@/lib/prisma";
import { FolioHome } from "@/components/folio/folio-home";
import { FolioFooter } from "@/components/folio/folio-footer";
import { FOLIO_CATEGORIES, folioBlurb, getFolioHomePhotos, getFolioSettings } from "@/lib/folio";

export default async function FolioHomePage() {
  const [settings, { hero, featured }, counts] = await Promise.all([
    getFolioSettings(),
    getFolioHomePhotos(),
    prisma.folioPhoto.groupBy({ by: ["category"], where: { active: true }, _count: true }),
  ]);

  const chapters = FOLIO_CATEGORIES.map((c) => ({
    slug: c.slug,
    label: c.label,
    blurb: folioBlurb(settings, c.key),
    count: counts.find((x) => x.category === c.key)?._count ?? 0,
    photos: featured[c.key],
  })).filter((c) => c.photos.length > 0);

  return (
    <FolioHome settings={settings} hero={hero} chapters={chapters}>
      <FolioFooter settings={settings} />
    </FolioHome>
  );
}
