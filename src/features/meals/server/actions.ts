'use server';

import { updateTag } from "next/cache";
import { getSession } from "@/src/features/auth/server/session";
import { fetchClient } from "@/src/utils/api";
import { imageContentType } from "../images";
import { CATEGORIES_TAG } from "./queries";

// Estado devolvido aos formulários (useActionState)
export type FormState = {
    status: 'idle' | 'success' | 'error';
    message: string;
    // Valores enviados, para repor o formulário quando há erro
    fields?: Record<string, string>;
};

type UploadResponse = {
    uuid: string;
    minioFileName: string;
    originalName: string;
    contentType: string;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB (ver serverActions.bodySizeLimit em next.config.ts)

const getText = (formData: FormData, name: string) => String(formData.get(name) ?? '').trim();

const errorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Erro inesperado. Tente novamente.';

const NOT_ALLOWED = 'Sessão expirada ou sem permissão. Inicie sessão novamente.';

// Cabeçalho com o token de quem gere o menu, ou null. As Server Actions podem ser
// chamadas fora da página, por isso cada uma verifica a sessão (a API volta a validá-la).
async function adminHeaders(): Promise<{ Authorization: string } | null> {
    const session = await getSession();
    return session?.isAdmin ? { Authorization: `Bearer ${session.accessToken}` } : null;
}

// Expira o cache das categorias; o próximo pedido busca dados novos na API
export async function refreshCategories() {
    if (!(await adminHeaders())) return;
    updateTag(CATEGORIES_TAG);
}

export async function createCategory(_prev: FormState, formData: FormData): Promise<FormState> {
    const description = getText(formData, 'description');

    if (!description) {
        return { status: 'error', message: 'Indique o nome da categoria.' };
    }

    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED, fields: { description } };

    try {
        await fetchClient('/categories', {
            method: 'POST',
            headers,
            body: JSON.stringify({ description }),
        });
    } catch (error) {
        return { status: 'error', message: errorMessage(error), fields: { description } };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: `Categoria "${description}" criada.` };
}

export async function createMeal(_prev: FormState, formData: FormData): Promise<FormState> {
    const fields = {
        title: getText(formData, 'title'),
        description: getText(formData, 'description'),
        price: getText(formData, 'price'),
        categoryId: getText(formData, 'categoryId'),
        badge: getText(formData, 'badge'),
        details: getText(formData, 'details'),
    };
    const image = formData.get('image');
    const price = Number(fields.price);

    if (!fields.title || !fields.description || !fields.categoryId) {
        return { status: 'error', message: 'Preencha o nome, a descrição e a categoria.', fields };
    }
    if (!Number.isFinite(price) || price <= 0) {
        return { status: 'error', message: 'Indique um preço válido.', fields };
    }

    const hasImage = image instanceof File && image.size > 0;
    // Outros formatos seriam aceites pela API, mas não apareciam no menu
    if (hasImage && !imageContentType(image.name)) {
        return { status: 'error', message: 'A imagem tem de ser JPG, PNG ou WebP.', fields };
    }
    if (hasImage && image.size > MAX_IMAGE_SIZE) {
        return { status: 'error', message: 'A imagem não pode ter mais de 5MB.', fields };
    }

    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED, fields };

    try {
        // A imagem é enviada primeiro; o prato guarda o nome do ficheiro no MinIO
        let imageName = '';
        if (hasImage) {
            const upload = new FormData();
            upload.append('file', image);
            const uploaded = await fetchClient<UploadResponse>('/files/upload', {
                method: 'POST',
                headers,
                body: upload,
            });
            imageName = uploaded.minioFileName;
        }

        await fetchClient('/meals', {
            method: 'POST',
            headers,
            body: JSON.stringify({ ...fields, price, imageName }),
        });
    } catch (error) {
        return { status: 'error', message: errorMessage(error), fields };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: `Prato "${fields.title}" criado.` };
}
