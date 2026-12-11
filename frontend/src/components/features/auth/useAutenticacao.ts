import { useEffect, useState } from 'react';
import {
  ErroApi,
  entrar as entrarNaApi,
  obterPerfil,
  type Utilizador,
} from './authApi.ts';

const CHAVE_SESSAO = 'caderneta-digital.sessao';

export type Sessao = {
  token: string;
  utilizador: Utilizador;
};

function lerSessao(): Sessao | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_SESSAO);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as Partial<Sessao>;
    if (typeof dados.token !== 'string' || !dados.utilizador) return null;
    return dados as Sessao;
  } catch {
    return null;
  }
}

function guardarSessao(sessao: Sessao): void {
  try {
    window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch {
    // Sem armazenamento disponível: a sessão dura apenas enquanto a página estiver aberta.
  }
}

function apagarSessao(): void {
  try {
    window.localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Nada a fazer.
  }
}

/**
 * Única fonte de verdade da autenticação.
 * - Entra pela API e guarda o token + perfil.
 * - Ao abrir a aplicação, valida o token em GET /api/auth/profile.
 * - Remove a sessão quando o servidor a considera inválida (401/403).
 */
export function useAutenticacao() {
  const [sessao, setSessao] = useState<Sessao | null>(lerSessao);
  const [aVerificar, setAVerificar] = useState(() => sessao !== null);

  const token = sessao?.token ?? null;

  useEffect(() => {
    if (!token) {
      setAVerificar(false);
      return;
    }

    let ativo = true;

    obterPerfil(token)
      .then((utilizador) => {
        if (!ativo) return;
        const atualizada: Sessao = { token, utilizador };
        guardarSessao(atualizada);
        setSessao(atualizada);
      })
      .catch((erro: unknown) => {
        if (!ativo) return;
        if (erro instanceof ErroApi && (erro.estado === 401 || erro.estado === 403)) {
          apagarSessao();
          setSessao(null);
        }
      })
      .finally(() => {
        if (ativo) setAVerificar(false);
      });

    return () => {
      ativo = false;
    };
  }, [token]);

  async function entrar(email: string, palavraPasse: string): Promise<string | null> {
    try {
      const resposta = await entrarNaApi(email, palavraPasse);
      const nova: Sessao = { token: resposta.accessToken, utilizador: resposta.user };
      guardarSessao(nova);
      setSessao(nova);
      setAVerificar(false);
      return null;
    } catch (erro) {
      if (erro instanceof ErroApi) return erro.message;
      return 'Não foi possível entrar. Tente novamente.';
    }
  }

  function terminarSessao(): void {
    apagarSessao();
    setSessao(null);
  }

  return { sessao, aVerificar, entrar, terminarSessao };
}
