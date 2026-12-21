import 'server-only';

import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { ACCESS_COOKIE, decodeJwt, isExpired } from './tokens';

export type Session = {
    accessToken: string;
    userName: string;
    isAdmin: boolean;
};

/**
 * Sessão do pedido actual, ou null. Lê cookies: nunca chamar dentro de 'use cache'.
 * Serve para decidir o que mostrar; quem autoriza de facto é a API, que valida o token.
 */
export async function getSession(): Promise<Session | null> {
    // A validade compara-se com a hora actual: só em pedidos reais, nunca num pré-carregamento
    await connection();
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (!token || isExpired(token, 0)) return null;
    const claims = decodeJwt(token);
    if (!claims) return null;
    return {
        accessToken: token,
        userName: claims.name || claims.preferred_username || '',
        isAdmin: claims.realm_access?.roles?.includes('ADMIN') ?? false,
    };
}
