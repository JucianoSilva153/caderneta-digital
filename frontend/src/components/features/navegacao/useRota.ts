import { useCallback, useEffect, useState } from 'react';

export type Pagina =
  | 'ocorrencias'
  | 'nova-ocorrencia'
  | 'detalhe-ocorrencia'
  | 'alunos'
  | 'novo-aluno'
  | 'editar-aluno'
  | 'ficha-aluno'
  | 'turmas'
  | 'relatorios'
  | 'gestao-escolar'
  | 'utilizadores';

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
    if (partes[1] === 'novo') return { pagina: 'novo-aluno', parametros };
    if (partes[1] && partes[2] === 'editar') {
      return {
        pagina: 'editar-aluno',
        alunoId: decodeURIComponent(partes[1]),
        parametros,
      };
    }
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
  if (seccao === 'gestao-escolar') return { pagina: 'gestao-escolar', parametros };

  if (seccao === 'utilizadores') return { pagina: 'utilizadores', parametros };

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
