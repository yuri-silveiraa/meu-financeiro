-- CreateTable
CREATE TABLE IF NOT EXISTS "users" (
    "id" SERIAL NOT NULL,
    "google_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "avatar_url" TEXT,
    "consent_accepted_at" TIMESTAMPTZ,
    "consent_ip" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "contas" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "banco" TEXT,
    "tipo_conta" TEXT DEFAULT 'corrente',
    "saldo_inicial" DECIMAL(12,2) DEFAULT 0,

    CONSTRAINT "contas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "categorias" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "cor" TEXT DEFAULT '#6366f1',
    "icone" TEXT DEFAULT 'folder',

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "cartoes" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "bandeira" TEXT,
    "limite" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dia_fechamento" INTEGER NOT NULL,
    "dia_vencimento" INTEGER NOT NULL,
    "conta_padrao_id" INTEGER,
    "cor" TEXT DEFAULT '#6366f1',
    "created_at" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cartoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "gastos_fixos" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "dia_vencimento" INTEGER NOT NULL,
    "tipo_pagamento" TEXT,
    "categoria_id" INTEGER,
    "conta_id" INTEGER,
    "cartao_id" INTEGER,
    "total_parcelas" INTEGER,
    "tipo" TEXT DEFAULT 'despesa',
    "ativo" BOOLEAN DEFAULT true,
    "data_criacao" DATE,

    CONSTRAINT "gastos_fixos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "transacoes" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "data" DATE NOT NULL,
    "descricao" TEXT,
    "valor" DECIMAL(12,2) NOT NULL,
    "tipo" TEXT NOT NULL,
    "tipo_pagamento" TEXT,
    "categoria_id" INTEGER,
    "conta_id" INTEGER,
    "cartao_id" INTEGER,
    "pago" BOOLEAN DEFAULT false,
    "gasto_fixo_id" INTEGER,
    "parcela_atual" INTEGER,
    "total_parcelas" INTEGER DEFAULT 1,
    "fatura_mes" INTEGER,
    "fatura_ano" INTEGER,
    "compra_grupo_id" TEXT,

    CONSTRAINT "transacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_google_id_key" ON "users"("google_id");
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
CREATE INDEX IF NOT EXISTS "idx_contas_user_id" ON "contas"("user_id");
CREATE INDEX IF NOT EXISTS "idx_categorias_user_id" ON "categorias"("user_id");
CREATE INDEX IF NOT EXISTS "idx_cartoes_user_id" ON "cartoes"("user_id");
CREATE INDEX IF NOT EXISTS "idx_gastos_fixos_user_id" ON "gastos_fixos"("user_id");
CREATE INDEX IF NOT EXISTS "idx_gastos_fixos_cartao_id" ON "gastos_fixos"("cartao_id");
CREATE INDEX IF NOT EXISTS "idx_transacoes_user_id" ON "transacoes"("user_id");
CREATE INDEX IF NOT EXISTS "idx_transacoes_data" ON "transacoes"("data");
CREATE INDEX IF NOT EXISTS "idx_transacoes_categoria_id" ON "transacoes"("categoria_id");
CREATE INDEX IF NOT EXISTS "idx_transacoes_conta_id" ON "transacoes"("conta_id");
CREATE INDEX IF NOT EXISTS "idx_transacoes_cartao_id" ON "transacoes"("cartao_id");
CREATE INDEX IF NOT EXISTS "idx_transacoes_fatura" ON "transacoes"("cartao_id", "fatura_ano", "fatura_mes");
CREATE INDEX IF NOT EXISTS "idx_transacoes_compra_grupo_id" ON "transacoes"("compra_grupo_id");

-- AddForeignKeys (idempotent)
DO $$ BEGIN
    ALTER TABLE "contas" ADD CONSTRAINT "contas_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "categorias" ADD CONSTRAINT "categorias_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "cartoes" ADD CONSTRAINT "cartoes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "cartoes" ADD CONSTRAINT "cartoes_conta_padrao_id_fkey" FOREIGN KEY ("conta_padrao_id") REFERENCES "contas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "gastos_fixos" ADD CONSTRAINT "gastos_fixos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "gastos_fixos" ADD CONSTRAINT "gastos_fixos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "gastos_fixos" ADD CONSTRAINT "gastos_fixos_conta_id_fkey" FOREIGN KEY ("conta_id") REFERENCES "contas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "gastos_fixos" ADD CONSTRAINT "gastos_fixos_cartao_id_fkey" FOREIGN KEY ("cartao_id") REFERENCES "cartoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_conta_id_fkey" FOREIGN KEY ("conta_id") REFERENCES "contas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_cartao_id_fkey" FOREIGN KEY ("cartao_id") REFERENCES "cartoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_gasto_fixo_id_fkey" FOREIGN KEY ("gasto_fixo_id") REFERENCES "gastos_fixos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
