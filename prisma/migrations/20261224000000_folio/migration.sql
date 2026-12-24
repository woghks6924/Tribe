-- 작가 포트폴리오(/hwanb) 테이블. 추가 전용이며 기존 테이블은 건드리지 않는다.
-- 여러 번 실행해도 안전하도록 모두 IF NOT EXISTS / 예외 무시로 작성했다.
DO $$ BEGIN CREATE TYPE "FolioCategory" AS ENUM ('SPORTS', 'WEDDING', 'EVENTS'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "FolioPriceLayout" AS ENUM ('CARDS', 'TABLE', 'LIST', 'NOTES'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "FolioInquiryStatus" AS ENUM ('NEW', 'REPLIED', 'BOOKED', 'CLOSED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "FolioScheduleStatus" AS ENUM ('TENTATIVE', 'CONFIRMED', 'DONE', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "FolioPhoto" (
    "id" TEXT NOT NULL,
    "category" "FolioCategory" NOT NULL,
    "album" TEXT NOT NULL DEFAULT '',
    "title" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "hero" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FolioPhoto_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "FolioPhoto_category_sortOrder_idx" ON "FolioPhoto"("category", "sortOrder");

CREATE TABLE IF NOT EXISTS "FolioPriceSection" (
    "id" TEXT NOT NULL,
    "category" "FolioCategory" NOT NULL,
    "tab" TEXT NOT NULL DEFAULT '',
    "heading" TEXT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "layout" "FolioPriceLayout" NOT NULL DEFAULT 'CARDS',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FolioPriceSection_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "FolioPriceSection_category_sortOrder_idx" ON "FolioPriceSection"("category", "sortOrder");

CREATE TABLE IF NOT EXISTS "FolioPriceRow" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" TEXT NOT NULL DEFAULT '',
    "originalPrice" TEXT NOT NULL DEFAULT '',
    "details" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "FolioPriceRow_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FolioPriceRow_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "FolioPriceSection"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "FolioPriceRow_sectionId_idx" ON "FolioPriceRow"("sectionId");

CREATE TABLE IF NOT EXISTS "FolioInquiry" (
    "id" TEXT NOT NULL,
    "category" "FolioCategory",
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "shootDate" TEXT,
    "message" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT '',
    "status" "FolioInquiryStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FolioInquiry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "FolioSchedule" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "startTime" TEXT,
    "endTime" TEXT,
    "title" TEXT NOT NULL,
    "category" "FolioCategory",
    "client" TEXT,
    "location" TEXT,
    "status" "FolioScheduleStatus" NOT NULL DEFAULT 'TENTATIVE',
    "memo" TEXT,
    "inquiryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FolioSchedule_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "FolioSchedule_date_idx" ON "FolioSchedule"("date");

CREATE TABLE IF NOT EXISTS "FolioSettings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "artistName" TEXT NOT NULL DEFAULT 'HWAN.B',
    "tagline" TEXT NOT NULL DEFAULT E'운동하는 사람, 결혼하는 두 사람, 모여 있는 사람들.\n움직이는 순간을 찍습니다.',
    "intro" TEXT NOT NULL DEFAULT E'러닝 클래스와 체육관, 예식장, 브랜드 행사장.\n사람들이 가장 자기답게 움직이는 자리에서 찍습니다.',
    "heroVideoUrl" TEXT NOT NULL DEFAULT '',
    "instagramHandle" TEXT NOT NULL DEFAULT 'hwan.b_pic',
    "email" TEXT NOT NULL DEFAULT 'woghks6924@naver.com',
    "kakaoUrl" TEXT NOT NULL DEFAULT 'http://pf.kakao.com/_xjHWxoxj/chat',
    "weddingInstagramHandle" TEXT NOT NULL DEFAULT 'leflou.snap',
    "clients" TEXT NOT NULL DEFAULT E'AWS\nPRESS PLAY Listening Party\nSWEATIE × BIKUS\nULULU YOGA',
    "sportsBlurb" TEXT NOT NULL DEFAULT '러닝 클래스, 트레이닝 세션, 스포츠 브랜드 행사. 땀과 호흡이 보이는 거리에서 찍습니다.',
    "weddingBlurb" TEXT NOT NULL DEFAULT '빛이 스며드는 찰나와 두 사람만의 표정을, 필름 같은 온도로 기록합니다. 르플루스냅(leflou)의 서브스냅과 야외스냅입니다.',
    "eventsBlurb" TEXT NOT NULL DEFAULT '기업 행사, 브랜드 런칭, 웰니스 클래스. 현장의 공기와 참가자의 표정을 함께 남깁니다.',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FolioSettings_pkey" PRIMARY KEY ("id")
);

-- 다른 테이블과 동일하게 RLS를 켠다(정책 없음 = anon 키로는 접근 불가, 서버의 Prisma 연결만 사용).
ALTER TABLE "FolioPhoto" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FolioPriceSection" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FolioPriceRow" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FolioInquiry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FolioSchedule" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FolioSettings" ENABLE ROW LEVEL SECURITY;
