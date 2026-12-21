// Regresso do Keycloak: valida o state, troca o código por tokens e grava-os em cookies httpOnly
import { NextResponse, type NextRequest } from 'next/server';
import { APP_URL, safeReturnTo } from '@/src/features/auth/server/config';
import { PKCE_COOKIE, cookieOptions, exchangeCode, tokenCookies } from '@/src/features/auth/server/tokens';

type Pkce = { state: string; verifier: string; returnTo: string };

function readPkce(request: NextRequest): Pkce | null {
    try {
        return JSON.parse(request.cookies.get(PKCE_COOKIE)?.value ?? 'null');
    } catch {
        return null;
    }
}

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const pkce = readPkce(request);
    const code = params.get('code');

    const tokens = pkce && code && params.get('state') === pkce.state
        ? await exchangeCode(code, pkce.verifier, `${APP_URL}/auth/callback`)
        : null;

    const response = NextResponse.redirect(
        new URL(pkce && tokens ? safeReturnTo(pkce.returnTo) : '/login?erro=1', APP_URL),
    );
    response.cookies.delete(PKCE_COOKIE);
    for (const cookie of tokens ? tokenCookies(tokens) : []) {
        response.cookies.set(cookie.name, cookie.value, cookieOptions(cookie.maxAge));
    }
    return response;
}
