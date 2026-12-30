-- CreateTable
CREATE TABLE "contact_messages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- Données personnelles : bloque l'accès via l'API de données Supabase (rôles
-- anon/authenticated). Prisma, propriétaire de la table, n'est pas concerné.
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
