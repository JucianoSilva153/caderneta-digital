/**
 * Cliente da API da Caderneta Digital.
 * Contrato do backend (NestJS): POST /api/auth/login e GET /api/auth/profile.
 * Em desenvolvimento, o Vite reencaminha /api para http://localhost:3000.
 */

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

/** Permite apontar para outra origem sem alterar o código (ex.: API publicada). */
const BASE_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');

const TEMPO_LIMITE_MS = 15_000;

export class ErroApi extends Error {
  readonly estado: number;

  constructor(mensagem: string, estado: number) {
    super(mensagem);
    this.name = 'ErroApi';
    this.estado = estado;
  }
}

type OpcoesPedido = {
  method?: 'GET' | 'POST';
  body?: unknown;
  token?: string;
};

function extrairMensagem(corpo: unknown, estado: number): string {
  // Mensagens fixas para os casos em que o texto do servidor não deve chegar ao utilizador.
  if (estado === 401) return 'Credenciais inválidas. Verifique o e-mail e a palavra-passe.';
  if (estado === 403) return 'A sua conta não tem permissão para esta ação.';

  if (typeof corpo === 'string' && corpo.trim()) return corpo;

  if (corpo && typeof corpo === 'object' && 'message' in corpo) {
    const { message } = corpo as { message?: unknown };
    if (Array.isArray(message)) {
      const mensagens = message.filter((item): item is string => typeof item === 'string');
      if (mensagens.length) return mensagens.join(' ');
    }
    if (typeof message === 'string' && message.trim()) return message;
  }

  if (estado === 0) return 'Não foi possível contactar o servidor.';
  return 'Ocorreu um erro ao contactar o servidor. Tente novamente.';
}

async function pedido<T>(caminho: string, opcoes: OpcoesPedido = {}): Promise<T> {
  const { method = 'GET', body, token } = opcoes;
  const controlador = new AbortController();
  const temporizador = window.setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);

  const cabecalhos: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  try {
    const resposta = await fetch(`${BASE_URL}${caminho}`, {
      method,
      headers: cabecalhos,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controlador.signal,
    });

    const texto = await resposta.text();
    let corpo: unknown = null;
    if (texto) {
      try {
        corpo = JSON.parse(texto);
      } catch {
        corpo = texto;
      }
    }

    if (!resposta.ok) {
      throw new ErroApi(extrairMensagem(corpo, resposta.status), resposta.status);
    }

    return corpo as T;
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro;

    const nome = erro instanceof Error ? erro.name : '';
    if (nome === 'AbortError') {
      throw new ErroApi('O servidor demorou demasiado a responder. Tente novamente.', 0);
    }

    throw new ErroApi(
      'Não foi possível contactar o servidor. Confirme que a API está a correr e tente novamente.',
      0,
    );
  } finally {
    window.clearTimeout(temporizador);
  }
}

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
