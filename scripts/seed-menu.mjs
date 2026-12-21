// Importa o menu em papel (scripts/menu-data.json) para a API.
//
// Uso: inicie sessão em /admin, copie o cookie `meal_at` (DevTools → Application → Cookies) e corra
//   MEAL_TOKEN=<token> node --env-file=.env.local scripts/seed-menu.mjs
//
// Pode ser corrido várias vezes: os pratos que já existem na categoria (mesmo nome e descrição) são ignorados.
// A cache da app actualiza-se sozinha em 30 s, ou logo com "Atualizar dados" em /admin.
import { readFile } from 'node:fs/promises';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9095/meal/api/v1';
const TOKEN = process.env.MEAL_TOKEN;
const PAGE_SIZE = 100;

if (!TOKEN) {
    console.error('Falta MEAL_TOKEN: inicie sessão em /admin e copie o valor do cookie meal_at.');
    process.exit(1);
}

const menu = JSON.parse(await readFile(new URL('./menu-data.json', import.meta.url), 'utf8'));

// Mesma lógica de erros que fetchClient (src/utils/api.ts), que só corre no servidor Next
async function api(method, path, body) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
            errorData?.message || errorData?.errorDescription || `Erro ${response.status}: ${response.statusText}`
        );
    }
    return response.status === 204 ? null : response.json().catch(() => null);
}

// Todas as páginas de categorias, como getCategories() em queries.ts
async function getCategories() {
    const categories = [];
    let totalPages = 1;
    for (let page = 0; page < totalPages; page++) {
        const { data } = await api('GET', `/categories?pag=${page}&size=${PAGE_SIZE}`);
        categories.push(...data.content);
        totalPages = data.totalPages;
    }
    return categories;
}

// Compara sem maiúsculas nem acentos ("Pequeno Almoço" = "pequeno almoco")
const normalize = (text) =>
    String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

const mealKey = (meal) => `${normalize(meal.title)}|${normalize(meal.description)}`;

// Devolve a categoria do menu em papel, renomeando "Almoço" ou criando-a quando falta
async function resolveCategory(description, categories) {
    const find = (name) => categories.find((category) => normalize(category.description) === normalize(name));

    const existing = find(description);
    if (existing) return existing;

    const lunch = find('Almoço');
    if (normalize(description) === normalize('Almoço e jantar') && lunch) {
        await api('PUT', `/categories/${encodeURIComponent(lunch.id)}`, { description });
        console.log(`Categoria "${lunch.description}" renomeada para "${description}".`);
        return { ...lunch, description };
    }

    await api('POST', '/categories', { description });
    console.log(`Categoria "${description}" criada.`);
    // A resposta do POST não é usada: volta a ler para obter o id
    const created = (await getCategories()).find((category) => normalize(category.description) === normalize(description));
    if (!created) throw new Error(`A categoria "${description}" foi criada mas não aparece na API.`);
    return created;
}

let created = 0;
let skipped = 0;
let failed = 0;

const categories = await getCategories();

for (const { category: description, items } of menu) {
    let category;
    try {
        category = await resolveCategory(description, categories);
    } catch (error) {
        console.error(`✗ Categoria "${description}": ${error.message}`);
        failed += items.length;
        continue;
    }

    const existingKeys = new Set((category.meals ?? []).map(mealKey));

    for (const item of items) {
        if (existingKeys.has(mealKey(item))) {
            skipped++;
            continue;
        }
        try {
            await api('POST', '/meals', {
                ...item,
                categoryId: category.id,
                badge: '',
                details: '',
                imageName: '',
            });
            existingKeys.add(mealKey(item));
            created++;
            console.log(`✓ ${description}: ${item.title} (${item.description}) — ${item.price} Kz`);
        } catch (error) {
            failed++;
            console.error(`✗ ${description}: ${item.title} (${item.description}) — ${error.message}`);
        }
    }
}

console.log(`\nCriados: ${created} · Já existiam: ${skipped} · Erros: ${failed}`);
if (failed) {
    console.log('Se o token expirou, inicie sessão outra vez em /admin, copie o novo meal_at e volte a correr.');
    process.exit(1);
}
