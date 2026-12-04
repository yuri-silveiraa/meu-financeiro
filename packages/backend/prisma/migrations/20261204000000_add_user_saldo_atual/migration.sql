-- Adicionar atributo saldo_atual persistente no usuário
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "saldo_atual" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- Popular saldo_atual dos usuários existentes com base no histórico real (saldo inicial das contas + receitas recebidas - despesas pagas)
UPDATE "users" u
SET "saldo_atual" = COALESCE((SELECT SUM("saldo_inicial") FROM "contas" WHERE "user_id" = u."id"), 0)
  + COALESCE((SELECT SUM("valor") FROM "transacoes" WHERE "user_id" = u."id" AND "tipo" = 'receita' AND "pago" = true), 0)
  - COALESCE((SELECT SUM("valor") FROM "transacoes" WHERE "user_id" = u."id" AND "tipo" = 'despesa' AND "pago" = true), 0);
