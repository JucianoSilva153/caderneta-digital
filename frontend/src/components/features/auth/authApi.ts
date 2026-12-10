/**
 * Cliente da API de autenticação.
 * Contrato do backend (NestJS): POST /api/auth/login e GET /api/auth/profile.
 */

import { ErroApi, pedido } from '../api/client.ts';

export { ErroApi };

export type TipoUtilizador = 'ADMIN' | 'COORDINATOR' | 'EMPLOYEE';

export type Utilizador = {
  id: string;
  name: string;
  email: string;
  userType: TipoUtilizador;
  active: boolean;
};

export type RespostaLogin = {
  accessToken: string;
  user: Utilizador;
};

export const NOMES_PERFIL: Record<TipoUtilizador, string> = {
  ADMIN: 'Administrador',
  COORDINATOR: 'Coordenador de turno',
  EMPLOYEE: 'Funcionário',
};

/** POST /api/auth/login */
export function entrar(email: string, palavraPasse: string): Promise<RespostaLogin> {
  return pedido<RespostaLogin>('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password: palavraPasse },
  });
}

/** GET /api/auth/profile — valida o token guardado e devolve o utilizador atual. */
export function obterPerfil(token: string): Promise<Utilizador> {
  return pedido<Utilizador>('/auth/profile', { token });
}
