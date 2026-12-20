// Configuração do login, lida das variáveis de ambiente (só no servidor)

/** URL pública desta app; tem de estar registada no cliente meal-web do Keycloak */
export const APP_URL = process.env.APP_URL ?? 'http://localhost:3000';

/** Emissor dos tokens: realm "meal" do Keycloak */
export const KEYCLOAK_ISSUER = process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8180/realms/meal';

export const KEYCLOAK_CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID ?? 'meal-web';

export const SECURE_COOKIES = APP_URL.startsWith('https://');

/** Só caminhos internos, para não permitir redirecionamentos abertos. */
export function safeReturnTo(value: unknown): string {
    const appUrl = new URL(APP_URL);
    if (typeof value !== 'string' || !value.startsWith('/') || !URL.canParse(value, appUrl)) return '/admin';
    // Decide sobre o URL já normalizado: "//host", "/\host" e "/a/..//host" levariam a outro site
    const url = new URL(value, appUrl);
    return url.origin === appUrl.origin && !url.pathname.startsWith('//') ? url.pathname + url.search : '/admin';
}
