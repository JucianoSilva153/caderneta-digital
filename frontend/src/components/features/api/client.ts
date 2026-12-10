/**
 * Cliente HTTP da aplicação.
 * Em desenvolvimento, o Vite reencaminha /api para http://localhost:3000
 * (ver vite.config.ts). O prefixo pode ser trocado com VITE_API_URL.
 */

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

export type MetodoHttp = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export type OpcoesPedido = {
  method?: MetodoHttp;
  body?: unknown;
  token?: string;
};

function extrairMensagem(corpo: unknown, estado: number): string {
  // Mensagens fixas para os casos em que o texto do servidor não deve chegar ao utilizador.
  if (estado === 401) {
    return 'A sessão expirou ou as credenciais são inválidas. Entre novamente.';
  }
  if (estado === 403) return 'A sua conta não tem permissão para esta ação.';

  if (typeof corpo === 'string' && corpo.trim()) return corpo;

  if (corpo && typeof corpo === 'object' && 'message' in corpo) {
    const { message } = corpo as { message?: unknown };
    if (Array.isArray(message)) {
      const mensagens = message.filter(
        (item): item is string => typeof item === 'string',
      );
      if (mensagens.length) return mensagens.join(' ');
    }
    if (typeof message === 'string' && message.trim()) return message;
  }

  if (estado === 0) return 'Não foi possível contactar o servidor.';
  return 'Ocorreu um erro ao contactar o servidor. Tente novamente.';
}

export async function pedido<T>(
  caminho: string,
  opcoes: OpcoesPedido = {},
): Promise<T> {
  const { method = 'GET', body, token } = opcoes;
  const controlador = new AbortController();
  const temporizador = window.setTimeout(
    () => controlador.abort(),
    TEMPO_LIMITE_MS,
  );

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
      throw new ErroApi(
        'O servidor demorou demasiado a responder. Tente novamente.',
        0,
      );
    }

    throw new ErroApi(
      'Não foi possível contactar o servidor. Confirme que a API está a correr e tente novamente.',
      0,
    );
  } finally {
    window.clearTimeout(temporizador);
  }
}

/** Converte qualquer erro numa mensagem pronta a mostrar ao utilizador. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroApi) return erro.message;
  if (erro instanceof Error && erro.message) return erro.message;
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
