/**
 * Cliente HTTP comum às páginas autenticadas.
 *
 * Usa o token guardado em `localStorage` na chave `caderneta-digital.sessao`
 * (a mesma de `useAutenticacao`) e o proxy do Vite (`/api` → `:3000`).
 * Em caso de 401/403, limpa a sessão e devolve o utilizador ao login.
 */
import { ErroApi } from '../auth/authApi.ts';

const BASE_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');
const CHAVE_SESSAO = 'caderneta-digital.sessao';
const TEMPO_LIMITE_MS = 15_000;

export type MetodoHttp = 'GET' | 'POST' | 'PATCH' | 'DELETE';

type OpcoesPedido = {
  method?: MetodoHttp;
  body?: unknown;
  token?: string;
};

function lerToken(): string | null {
  let conteudoSessao: string | null;

  try {
    conteudoSessao = window.localStorage.getItem(CHAVE_SESSAO);
  } catch {
    // Armazenamento indisponível (ex.: navegação privada): não há token.
    return null;
  }

  if (!conteudoSessao) return null;

  try {
    const dados = JSON.parse(conteudoSessao) as { token?: unknown };
    return typeof dados.token === 'string' ? dados.token : null;
  } catch {
    // Sessão guardada com JSON inválido: descarta-a para o utilizador voltar a entrar.
    limparSessao();
    return null;
  }
}

function limparSessao(): void {
  try {
    window.localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Sem armazenamento disponível: nada a limpar.
  }
}

function extrairMensagem(corpo: unknown, estado: number): string {
  if (estado === 401) return 'A sessão expirou. Volte a entrar.';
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

export async function pedidoApi<T>(
  caminho: string,
  opcoes: OpcoesPedido = {},
): Promise<T> {
  const { method = 'GET', body, token } = opcoes;
  const tokenEfetivo = token ?? lerToken();
  const controlador = new AbortController();
  const temporizador = window.setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);

  const cabecalhos: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (tokenEfetivo) cabecalhos.Authorization = `Bearer ${tokenEfetivo}`;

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
      if (resposta.status === 401) {
        limparSessao();
        window.location.hash = '/';
        window.location.reload();
      }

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

/** Constrói uma query string ignorando valores vazios. */
export function comConsulta(
  caminho: string,
  parametros: Record<string, string | number | undefined>,
): string {
  const consulta = new URLSearchParams();

  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor === undefined || valor === '') continue;
    consulta.set(chave, String(valor));
  }

  const texto = consulta.toString();
  return texto ? `${caminho}?${texto}` : caminho;
}
