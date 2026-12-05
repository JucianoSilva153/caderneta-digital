import { SetMetadata } from '@nestjs/common';

/**
 * Marca uma rota como pública, dispensando a autenticação JWT.
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
