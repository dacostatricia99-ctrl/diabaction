-- Champs saisis dans l'admin et affichés publiquement, jusqu'ici non conservés.
ALTER TABLE "centers" ADD COLUMN "is_open" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "events" ADD COLUMN "city" TEXT;
ALTER TABLE "products" ADD COLUMN "price_label" TEXT;
ALTER TABLE "educational_resources" ADD COLUMN "reading_time" TEXT;

-- Reprise des temps de lecture des ressources initiales (sans effet si absentes).
UPDATE "educational_resources" SET "reading_time" = '5 min' WHERE "slug" = 'bien-manger-avec-le-diabete';
UPDATE "educational_resources" SET "reading_time" = '6 min' WHERE "slug" = 'prevenir-les-complications';
UPDATE "educational_resources" SET "reading_time" = '4 min' WHERE "slug" = 'diabete-et-bien-etre';
