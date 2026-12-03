-- Garantir colunas de consentimento em bancos legados antes da limpeza
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "consent_accepted_at" TIMESTAMPTZ;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "consent_ip" TEXT;

-- Remover colunas legadas do bot de WhatsApp
ALTER TABLE "users" DROP COLUMN IF EXISTS "whatsapp_number";
ALTER TABLE "users" DROP COLUMN IF EXISTS "phone_verified";
ALTER TABLE "users" DROP COLUMN IF EXISTS "phone_verified_at";

-- Remover tabela legada de Metas
DROP TABLE IF EXISTS "metas";
