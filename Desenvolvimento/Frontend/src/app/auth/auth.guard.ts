import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Exige login. No SSR não há token (ele vive no localStorage), então
 * libera e deixa a decisão para o navegador na hidratação.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
  if (inject(AuthService).logado()) return true;
  return inject(Router).createUrlTree(['/entrar'], { queryParams: { voltar: state.url } });
};
