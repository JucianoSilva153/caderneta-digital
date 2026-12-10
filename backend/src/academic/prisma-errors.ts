import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

/**
 * Traduz os erros do Prisma em respostas que explicam como corrigir,
 * em vez de deixar o erro técnico chegar ao utilizador (RF-07, RN-04).
 */
export function traduzirErroPrisma(error: unknown, entidade: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const alvo = (error.meta as { target?: string[] } | undefined)?.target;
      const campos = Array.isArray(alvo) ? alvo.join(', ') : null;
      throw new ConflictException(
        campos
          ? `Já existe um ${entidade} com o mesmo ${campos}. Altere o valor e tente novamente.`
          : `Já existe um ${entidade} com esses dados. Altere o valor e tente novamente.`,
      );
    }

    if (error.code === 'P2003') {
      throw new ConflictException(
        `Não é possível eliminar ou alterar este ${entidade}: existem registos associados. Remova primeiro os registos que dependem dele.`,
      );
    }

    if (error.code === 'P2025') {
      throw new NotFoundException(
        `O ${entidade} indicado não existe. Atualize a lista e tente novamente.`,
      );
    }
  }

  throw error;
}
