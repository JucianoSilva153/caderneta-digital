/**
 * Validação do formulário de entrada.
 * As mensagens explicam como corrigir o campo (WCAG 3.3.1 e 3.3.3).
 */

export type ErrosLogin = {
  email?: string;
  palavraPasse?: string;
};

const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(email: string, palavraPasse: string): ErrosLogin {
  const erros: ErrosLogin = {};

  const emailLimpo = email.trim();
  if (!emailLimpo) {
    erros.email = 'Escreva o seu e-mail institucional (ex.: nome@isptec.co.ao).';
  } else if (!PADRAO_EMAIL.test(emailLimpo)) {
    erros.email = 'O e-mail não parece válido. Confirme se tem «@» e o domínio.';
  }

  if (!palavraPasse) {
    erros.palavraPasse = 'Escreva a sua palavra-passe. Se a esqueceu, contacte o administrador.';
  } else if (palavraPasse.length < 8) {
    erros.palavraPasse = 'A palavra-passe deve ter pelo menos 8 caracteres.';
  }

  return erros;
}
