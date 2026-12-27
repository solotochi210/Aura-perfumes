CREATE TYPE "Gender" AS ENUM ('MEN', 'WOMEN', 'UNISEX');

ALTER TABLE "Product" ADD COLUMN "compareAtPrice" INTEGER,
ADD COLUMN "gender" "Gender",
ADD COLUMN "scentFamily" TEXT NOT NULL DEFAULT '';

CREATE INDEX "Product_gender_idx" ON "Product"("gender");
CREATE INDEX "Product_scentFamily_idx" ON "Product"("scentFamily");

CREATE TABLE "HeroSlide" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HeroSlide_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HeroSlide_productId_key" ON "HeroSlide"("productId");
CREATE UNIQUE INDEX "HeroSlide_position_key" ON "HeroSlide"("position");
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "HeroSlide" ("id", "productId", "position")
SELECT 'hero-' || seed.position, product."id", seed.position
FROM (VALUES
    (1, 'al-haramain-amber-oud-tobacco-edition-100ml'),
    (2, 'chanel-allure-homme'),
    (3, 'bois-imperial-essential-parfums-paris-100ml'),
    (4, 'ana-abiyadh-coral-edp-100ml'),
    (5, 'maahir-legacy-lattafa-100ml-edp'),
    (6, 'maison-oud-aristocrat')
) AS seed(position, slug)
JOIN "Product" AS product ON product."slug" = seed.slug;

CREATE TABLE "GalleryPhoto" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GalleryPhoto_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GalleryPhoto_position_idx" ON "GalleryPhoto"("position");

CREATE TABLE "NewsletterSubscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "unsubscribeToken" TEXT NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unsubscribedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeToken_key" ON "NewsletterSubscriber"("unsubscribeToken");
CREATE INDEX "NewsletterSubscriber_unsubscribedAt_createdAt_idx" ON "NewsletterSubscriber"("unsubscribedAt", "createdAt");
