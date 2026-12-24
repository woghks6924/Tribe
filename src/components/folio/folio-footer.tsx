import Link from "next/link";
import { folioInstagramDmUrl, type FolioSettingsData } from "@/lib/folio-shared";

export function FolioFooter({ settings }: { settings: FolioSettingsData }) {
  return (
    <footer className="flex flex-col gap-6 border-t border-current/20 px-[6vw] py-10 text-sm md:flex-row md:items-end md:justify-between md:px-[4vw]">
      <div className="flex flex-col gap-1">
        <Link href="/hwanb" className="text-lg font-extrabold tracking-[-0.02em]">
          {settings.artistName}
        </Link>
        <span className="opacity-60">스포츠, 웨딩, 행사 사진</span>
      </div>
      <div className="flex flex-col gap-1.5 md:items-end">
        <a href={`https://www.instagram.com/${settings.instagramHandle}`} target="_blank" rel="noopener noreferrer" className="hover:opacity-60">
          Instagram @{settings.instagramHandle}
        </a>
        <a href={folioInstagramDmUrl(settings.instagramHandle)} target="_blank" rel="noopener noreferrer" className="hover:opacity-60">
          인스타그램 DM 보내기
        </a>
        <a href={`mailto:${settings.email}`} className="hover:opacity-60">
          {settings.email}
        </a>
        <span className="pt-2 text-xs opacity-50">
          © {new Date().getFullYear()} {settings.artistName}
        </span>
      </div>
    </footer>
  );
}
