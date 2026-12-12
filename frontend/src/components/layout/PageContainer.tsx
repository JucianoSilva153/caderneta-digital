import { useEffect, useRef, type ReactNode } from 'react';

type Props = {
  etiqueta?: string;
  titulo: string;
  subtitulo?: string;
  acoes?: ReactNode;
  antes?: ReactNode;
  children: ReactNode;
};

/**
 * Moldura comum das páginas autenticadas.
 * O h1 recebe foco ao montar para que leitores de ecrã anunciem a nova página
 * (WCAG 2.2, critério 2.4.3 — ordem de foco significativa).
 */
export default function PageContainer({
  etiqueta,
  titulo,
  subtitulo,
  acoes,
  antes,
  children,
}: Props) {
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    tituloRef.current?.focus();
  }, []);

  return (
    <main className="conteudo-principal" id="conteudo" aria-labelledby="titulo-pagina">
      {antes}

      <header className="cabecalho-pagina">
        <div className="cabecalho-pagina-texto">
          {etiqueta && <p className="etiqueta-seccao">{etiqueta}</p>}
          <h1 id="titulo-pagina" ref={tituloRef} tabIndex={-1}>
            {titulo}
          </h1>
          {subtitulo && <p className="subtitulo-pagina">{subtitulo}</p>}
        </div>
        {acoes && <div className="cabecalho-pagina-acoes">{acoes}</div>}
      </header>

      {children}
    </main>
  );
}
