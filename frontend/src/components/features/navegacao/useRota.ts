import { useCallback, useEffect, useState } from 'react';

export type Pagina =
  | 'ocorrencias'
  | 'nova-ocorrencia'
  | 'detalhe-ocorrencia'
  | 'alunos'
  | 'ficha-aluno'
  | 'turmas'
  | 'relatorios';

export type Rota = {
  pagina: Pagina;
  alunoId?: string;
  ocorrenciaId?: string;
  parametros: URLSearchParams;
};

function lerRota(): Rota {
  const bruto = window.location.hash.replace(/^#\/?/, '');
  const [caminho, consulta = ''] = bruto.split('?');
  const partes = caminho.split('/').filter(Boolean);
  const parametros = new URLSearchParams(consulta);

  const seccao = partes[0] ?? 'ocorrencias';

  if (seccao === 'ocorrencias') {
    if (partes[1] === 'nova') return { pagina: 'nova-ocorrencia', parametros };
    if (partes[1]) {
      return {
        pagina: 'detalhe-ocorrencia',
        ocorrenciaId: decodeURIComponent(partes[1]),
        parametros,
      };
    }
    return { pagina: 'ocorrencias', parametros };
  }

  if (seccao === 'alunos') {
    if (partes[1]) {
      return {
        pagina: 'ficha-aluno',
        alunoId: decodeURIComponent(partes[1]),
        parametros,
      };
    }
    return { pagina: 'alunos', parametros };
  }

  if (seccao === 'turmas') return { pagina: 'turmas', parametros };
  if (seccao === 'relatorios') return { pagina: 'relatorios', parametros };

  return { pagina: 'ocorrencias', parametros };
}

export function useRota() {
  const [rota, setRota] = useState<Rota>(lerRota);

  useEffect(() => {
    const atualizar = () => setRota(lerRota());
    window.addEventListener('hashchange', atualizar);
    return () => window.removeEventListener('hashchange', atualizar);
  }, []);

  const navegar = useCallback((destino: string) => {
    const limpo = destino.replace(/^#?\/?/, '');
    window.location.hash = `/${limpo}`;
  }, []);

  return { ...rota, navegar };
}
