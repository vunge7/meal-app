'use client'

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Igual ao perfil `menu` (next.config.ts): antes disto os dados ainda são recentes
const STALE_TIME = 30 * 1000;

/**
 * Revalida a página quando o separador/janela volta a ter foco ou a ligação
 * é restabelecida, para nunca ser preciso recarregar o browser.
 *
 * Escuta-se também o `focus` da janela (não só `visibilitychange`): com duas
 * janelas lado a lado o separador nunca fica oculto. O `router.refresh()` volta
 * a renderizar os Server Components; a cache do servidor serve os dados e,
 * se estiverem desactualizados, regenera-os em segundo plano.
 */
export const RefreshOnFocus = () => {
    const router = useRouter();
    const lastRefresh = useRef(0);

    useEffect(() => {
        lastRefresh.current = Date.now();

        const refresh = () => {
            if (document.visibilityState !== 'visible') return;
            if (Date.now() - lastRefresh.current < STALE_TIME) return;
            lastRefresh.current = Date.now();
            router.refresh();
        };

        document.addEventListener('visibilitychange', refresh);
        window.addEventListener('focus', refresh);
        window.addEventListener('online', refresh);
        return () => {
            document.removeEventListener('visibilitychange', refresh);
            window.removeEventListener('focus', refresh);
            window.removeEventListener('online', refresh);
        };
    }, [router]);

    return null;
};
