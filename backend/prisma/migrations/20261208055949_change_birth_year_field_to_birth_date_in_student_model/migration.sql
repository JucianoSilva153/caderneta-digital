-- Migração segura: preserva os dados de `birthYear` em `birthDate`.
-- A versão anterior fazia DROP + ADD NOT NULL e falhava em bases com alunos.
-- Um ano com quatro dígitos passa a 1 de Janeiro desse ano.

ALTER TABLE "Student" ADD COLUMN "birthDate" TEXT;

UPDATE "Student"
SET "birthDate" = CASE
  WHEN "birthYear" ~ '^[0-9]{4}$' THEN "birthYear" || '-01-01'
  ELSE "birthYear"
END
WHERE "birthDate" IS NULL;

ALTER TABLE "Student" ALTER COLUMN "birthDate" SET NOT NULL;

ALTER TABLE "Student" DROP COLUMN "birthYear";
