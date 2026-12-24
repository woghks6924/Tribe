import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FolioShell } from "@/components/folio/folio-shell";
import { FolioGallery } from "@/components/folio/folio-gallery";
import { folioBlurb, folioCategoryBySlug, folioInstagramDmUrl, getFolioPhotos, getFolioSettings } from "@/lib/folio";

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = folioCategoryBySlug(category);
  if (!cat) return {};
  const settings = await getFolioSettings();
  return { title: `${cat.label} 사진`, description: folioBlurb(settings, cat.key) };
}

export default async function FolioCategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = folioCategoryBySlug(category);
  if (!cat) notFound();

  const [settings, photos] = await Promise.all([getFolioSettings(), getFolioPhotos(cat.key)]);
  const isWedding = cat.key === "WEDDING";

  return (
    <FolioShell tone={cat.slug} settings={settings}>
      <div className="px-[6vw] pt-[22svh] pb-10 md:px-[4vw] md:pb-14">
        {isWedding && (
          <Image
            src="/hwanb/wedding/leflou-logo-black.png"
            alt="leflou 르플루스냅"
            width={1190}
            height={746}
            className="mb-8 h-14 w-auto md:h-20"
          />
        )}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <h1
            className={
              isWedding
                ? "folio-serif text-[21vw] leading-[0.95] tracking-[-0.07em] md:text-[11vw]"
                : "text-[21vw] leading-[0.9] font-extrabold tracking-[-0.045em] md:text-[11vw]"
            }
          >
            {cat.label}
          </h1>
          <div className="flex max-w-md flex-col gap-5 md:pb-3">
            <p className="text-[16px] leading-[1.7]">{folioBlurb(settings, cat.key)}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/hwanb/pricing?c=${cat.slug}`} className="folio-btn folio-btn-solid">
                {cat.label} 가격 보기
              </Link>
              {isWedding ? (
                <a href={settings.kakaoUrl} target="_blank" rel="noopener noreferrer" className="folio-btn">
                  카카오톡으로 문의하기
                </a>
              ) : (
                <a
                  href={folioInstagramDmUrl(settings.instagramHandle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="folio-btn"
                >
                  인스타그램 DM 보내기
                </a>
              )}
            </div>
            {isWedding && (
              <a
                href={`https://www.instagram.com/${settings.weddingInstagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="folio-link w-fit text-sm"
              >
                Instagram @{settings.weddingInstagramHandle}
              </a>
            )}
          </div>
        </div>
      </div>

      <FolioGallery photos={photos} categoryLabel={cat.label} />
    </FolioShell>
  );
}
