// Só para a gestão do menu: renova o access token quando está a expirar
// e manda para /login quem não tem sessão. O menu é público e não passa por aqui.
import { NextResponse, type NextRequest } from 'next/server';
import {
    ACCESS_COOKIE,
    ID_COOKIE,
    REFRESH_COOKIE,
    cookieOptions,
    isExpired,
    refreshTokens,
    tokenCookies,
} from '@/src/features/auth/server/tokens';

export async function proxy(request: NextRequest) {
    const access = request.cookies.get(ACCESS_COOKIE)?.value;
    if (access && !isExpired(access)) return NextResponse.next();

    const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
    const tokens = refresh ? await refreshTokens(refresh) : null;
    if (tokens) {
        const fresh = tokenCookies(tokens);
        // Os componentes do servidor lêem os cookies do pedido: passam já a ver o token novo
        for (const cookie of fresh) request.cookies.set(cookie.name, cookie.value);
        const response = NextResponse.next({ request: { headers: request.headers } });
        for (const cookie of fresh) response.cookies.set(cookie.name, cookie.value, cookieOptions(cookie.maxAge));
        return response;
    }

    // As Server Actions (POST) seguem: devolvem o erro ao formulário sem perder o que foi escrito
    if (request.method !== 'GET') return NextResponse.next();

    const returnTo = encodeURIComponent(request.nextUrl.pathname);
    const response = NextResponse.redirect(new URL(`/login?returnTo=${returnTo}`, request.url));
    for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ID_COOKIE]) response.cookies.delete(name);
    return response;
}

export const config = {
    matcher: ['/admin/:path*'],
};
