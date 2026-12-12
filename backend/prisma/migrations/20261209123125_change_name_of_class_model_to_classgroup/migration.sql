-- Renomeia a tabela sem perder dados: a versão anterior fazia DROP + CREATE
-- e deixava as turmas vazias, falhando as chaves estrangeiras de Student e
-- IncidentStudent em bases com dados.

ALTER TABLE "Class" RENAME TO "ClassGroup";

ALTER TABLE "ClassGroup" RENAME CONSTRAINT "Class_pkey" TO "ClassGroup_pkey";
ALTER TABLE "ClassGroup" RENAME CONSTRAINT "Class_gradeId_fkey" TO "ClassGroup_gradeId_fkey";
ALTER TABLE "ClassGroup" RENAME CONSTRAINT "Class_shiftId_fkey" TO "ClassGroup_shiftId_fkey";

ALTER INDEX "Class_name_academicYear_gradeId_shiftId_key"
  RENAME TO "ClassGroup_name_academicYear_gradeId_shiftId_key";
