// Tokens OIDC guardados em cookies httpOnly. Usado pelo proxy, pelas rotas /auth e pela sessão.
import { KEYCLOAK_CLIENT_ID, KEYCLOAK_ISSUER, SECURE_COOKIES } from './config';

// Prefixo próprio: em localhost os cookies são partilhados entre apps de portas diferentes
export const ACCESS_COOKIE = 'meal_at';
export const REFRESH_COOKIE = 'meal_rt';
export const ID_COOKIE = 'meal_it';
export const PKCE_COOKIE = 'meal_pkce';

export type TokenSet = {
    access_token: string;
    refresh_token?: string;
    id_token?: string;
    expires_in: number;
    refresh_expires_in?: number;
};

type Claims = {
    exp: number;
    name?: string;
    preferred_username?: string;
    realm_access?: { roles?: string[] };
};

/** Lê o conteúdo de um JWT sem validar a assinatura (a API valida-a em cada pedido). */
export function decodeJwt(token: string): Claims | null {
    try {
        return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as Claims;
    } catch {
        return null;
    }
}

export function isExpired(token: string, marginSeconds = 30): boolean {
    const claims = decodeJwt(token);
    return !claims || claims.exp * 1000 <= Date.now() + marginSeconds * 1000;
}

export const cookieOptions = (maxAge: number) => ({
    httpOnly: true,
    secure: SECURE_COOKIES,
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
});

/** Cookies a gravar a partir de uma resposta do endpoint de tokens. */
export function tokenCookies(tokens: TokenSet): { name: string; value: string; maxAge: number }[] {
    const refreshMaxAge = tokens.refresh_expires_in || 8 * 3600;
    const cookies = [{ name: ACCESS_COOKIE, value: tokens.access_token, maxAge: tokens.expires_in }];
    if (tokens.refresh_token) cookies.push({ name: REFRESH_COOKIE, value: tokens.refresh_token, maxAge: refreshMaxAge });
    if (tokens.id_token) cookies.push({ name: ID_COOKIE, value: tokens.id_token, maxAge: refreshMaxAge });
    return cookies;
}

async function tokenRequest(body: Record<string, string>): Promise<TokenSet | null> {
    try {
        const response = await fetch(`${KEYCLOAK_ISSUER}/protocol/openid-connect/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ client_id: KEYCLOAK_CLIENT_ID, ...body }),
            cache: 'no-store',
        });
        return response.ok ? ((await response.json()) as TokenSet) : null;
    } catch (error) {
        console.error('Keycloak inacessível:', error);
        return null;
    }
}

export function exchangeCode(code: string, verifier: string, redirectUri: string) {
    return tokenRequest({ grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: redirectUri });
}

export function refreshTokens(refreshToken: string) {
    return tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken });
}
