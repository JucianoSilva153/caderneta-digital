import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Trava quem tenta adivinhar palavras-passe: 10 tentativas por minuto e por endereço.
 */
@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected async getErrorMessage(): Promise<string> {
    return 'Demasiadas tentativas de entrada. Aguarde um minuto e tente novamente.';
  }
}
