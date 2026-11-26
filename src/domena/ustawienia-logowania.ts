// Ocena ustawień logowania zwracanych przez usługę (adres /auth/v1/settings).
// Oczekiwane (zadanie Z-3): tylko e-mail, rejestracja włączona, bez potwierdzania adresu.

export interface UstawieniaUslugiLogowania {
  external?: Record<string, boolean>;
  disable_signup?: boolean;
  mailer_autoconfirm?: boolean;
  saml_enabled?: boolean;
  passkeys_enabled?: boolean;
}

export function problemyUstawienLogowania(ustawienia: UstawieniaUslugiLogowania): string[] {
  const metody = ustawienia.external ?? {};
  const problemy: string[] = [];

  if (metody.email !== true) problemy.push('Logowanie e-mailem jest wyłączone, a musi być włączone.');
  for (const [metoda, wlaczona] of Object.entries(metody)) {
    if (metoda !== 'email' && wlaczona === true) {
      problemy.push(`Włączona jest dodatkowa metoda logowania: ${metoda}. Wyłącz ją.`);
    }
  }
  if (ustawienia.saml_enabled === true) problemy.push('Włączone jest logowanie SAML. Wyłącz je.');
  if (ustawienia.passkeys_enabled === true) problemy.push('Włączone są klucze dostępu (passkeys). Wyłącz je.');
  if (ustawienia.disable_signup !== false) problemy.push('Rejestracja nowych kont jest wyłączona, a musi być włączona.');
  if (ustawienia.mailer_autoconfirm !== true) problemy.push('Potwierdzanie e-maila jest włączone. Wyłącz je.');

  return problemy;
}
