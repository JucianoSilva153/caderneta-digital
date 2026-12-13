/**
 * Gera e descarrega um ficheiro CSV local, sem depender da API.
 * Usa «;» como separador e BOM UTF-8 para abrir corretamente no Excel em pt-PT.
 */
export function descarregarCsv(
  nomeFicheiro: string,
  linhas: (string | number)[][],
): void {
  const escapar = (valor: string | number): string => {
    const texto = String(valor);
    return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  };

  const conteudo = linhas.map((linha) => linha.map(escapar).join(';')).join('\r\n');
  const ficheiro = nomeFicheiro.endsWith('.csv') ? nomeFicheiro : `${nomeFicheiro}.csv`;
  const blob = new Blob([`\uFEFF${conteudo}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const ligacao = document.createElement('a');

  ligacao.href = url;
  ligacao.download = ficheiro;
  document.body.appendChild(ligacao);
  ligacao.click();
  ligacao.remove();
  URL.revokeObjectURL(url);
}
