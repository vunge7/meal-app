import 'server-only';

import { cacheLife, cacheTag } from "next/cache";
import { fetchClient } from "@/src/utils/api";
import { Category, SpringPageReponse } from "@/src/types/Category";

/**
 * Política de cache dos dados do menu (no servidor).
 *
 * Os dados pertencem à API e podem mudar fora desta app (alterações feitas
 * directamente no backend). Por isso a cache é "stale-while-revalidate":
 *
 *  - o perfil `menu` (next.config.ts) considera os dados desactualizados
 *    passados 30 s; o pedido seguinte recebe a versão em cache e o servidor
 *    regenera-a em segundo plano;
 *  - o browser volta a pedir a página quando o separador/janela recupera o
 *    foco ou a ligação é restabelecida (`RefreshOnFocus`);
 *  - depois de uma escrita, a tag afectada é expirada com `updateTag`
 *    (actions.ts), e o botão "Atualizar dados" do admin expira tudo.
 *
 * Nunca é preciso recarregar o browser para ver dados novos.
 */

// Identidade única de leitura e invalidação (ver actions.ts)
export const CATEGORIES_TAG = 'categories';

const PAGE_SIZE = 100;

export async function getCategories(): Promise<Category[]> {
    'use cache'
    cacheLife('menu');
    cacheTag(CATEGORIES_TAG);

    // A API devolve as categorias por páginas (10 por omissão): lê todas, para não faltar nenhuma
    const categories: Category[] = [];
    let totalPages = 1;
    for (let page = 0; page < totalPages; page++) {
        const { data } = await fetchClient<SpringPageReponse<Category>>(
            `/categories?pag=${page}&size=${PAGE_SIZE}`
        );
        categories.push(...data.content);
        totalPages = data.totalPages;
    }
    return categories;
}
