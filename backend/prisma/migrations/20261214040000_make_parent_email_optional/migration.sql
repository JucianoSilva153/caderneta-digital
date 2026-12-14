-- O e-mail do encarregado é opcional no modelo e no formulário, mas a coluna ficou obrigatória.
-- AlterTable
ALTER TABLE "Parent" ALTER COLUMN "email" DROP NOT NULL;
