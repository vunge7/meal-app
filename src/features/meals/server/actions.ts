'use server';

import { updateTag } from "next/cache";
import { getSession } from "@/src/features/auth/server/session";
import { fetchClient } from "@/src/utils/api";
import { imageContentType, MAX_IMAGE_SIZE } from "../images";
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

export async function updateCategory(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
    const description = getText(formData, 'description');
    const fields = { description };

    if (!description) {
        return { status: 'error', message: 'Indique o nome da categoria.', fields };
    }

    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED, fields };

    try {
        await fetchClient(`/categories/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ description }),
        });
    } catch (error) {
        return { status: 'error', message: errorMessage(error), fields };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: `Categoria "${description}" alterada.` };
}

// A API elimina também os pratos da categoria
export async function deleteCategory(id: string): Promise<FormState> {
    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED };

    try {
        await fetchClient(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE', headers });
    } catch (error) {
        return { status: 'error', message: errorMessage(error) };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: 'Categoria eliminada.' };
}

type MealInput = {
    fields: Record<string, string>;
    price: number;
    image: File | null;
    // Mensagem a mostrar quando os dados não são válidos
    error: string | null;
};

// Lê e valida os campos comuns a criar e alterar um prato
function readMealForm(formData: FormData): MealInput {
    const fields = {
        title: getText(formData, 'title'),
        description: getText(formData, 'description'),
        price: getText(formData, 'price'),
        categoryId: getText(formData, 'categoryId'),
        badge: getText(formData, 'badge'),
        details: getText(formData, 'details'),
    };
    const file = formData.get('image');
    const image = file instanceof File && file.size > 0 ? file : null;
    const price = Number(fields.price);

    let error: string | null = null;
    if (!fields.title || !fields.description || !fields.categoryId) {
        error = 'Preencha o nome, a descrição e a categoria.';
    } else if (!Number.isFinite(price) || price <= 0) {
        error = 'Indique um preço válido.';
    } else if (image && !imageContentType(image.name)) {
        // Outros formatos seriam aceites pela API, mas não apareciam no menu
        error = 'A imagem tem de ser JPG, PNG ou WebP.';
    } else if (image && image.size > MAX_IMAGE_SIZE) {
        error = 'A imagem não pode ter mais de 5MB.';
    }

    return { fields, price, image, error };
}

// Envia a imagem para a API e devolve o nome do ficheiro no MinIO, que o prato guarda
async function uploadImage(image: File, headers: { Authorization: string }): Promise<string> {
    const upload = new FormData();
    upload.append('file', image);
    const uploaded = await fetchClient<UploadResponse>('/files/upload', {
        method: 'POST',
        headers,
        body: upload,
    });
    return uploaded.minioFileName;
}

export async function createMeal(_prev: FormState, formData: FormData): Promise<FormState> {
    const { fields, price, image, error } = readMealForm(formData);
    if (error) return { status: 'error', message: error, fields };

    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED, fields };

    try {
        const imageName = image ? await uploadImage(image, headers) : '';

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

export async function updateMeal(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
    const { fields: mealFields, price, image, error } = readMealForm(formData);
    const removeImage = getText(formData, 'removeImage');
    const fields = { ...mealFields, removeImage };
    if (error) return { status: 'error', message: error, fields };

    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED, fields };

    try {
        // Sem imageName no pedido (undefined não vai no JSON), a API mantém a fotografia; vazio retira-a
        let imageName: string | undefined;
        if (image) imageName = await uploadImage(image, headers);
        else if (removeImage) imageName = '';

        await fetchClient(`/meals/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ ...mealFields, price, imageName }),
        });
    } catch (error) {
        return { status: 'error', message: errorMessage(error), fields };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: `Prato "${mealFields.title}" alterado.` };
}

export async function deleteMeal(id: string): Promise<FormState> {
    const headers = await adminHeaders();
    if (!headers) return { status: 'error', message: NOT_ALLOWED };

    try {
        await fetchClient(`/meals/${encodeURIComponent(id)}`, { method: 'DELETE', headers });
    } catch (error) {
        return { status: 'error', message: errorMessage(error) };
    }

    updateTag(CATEGORIES_TAG);
    return { status: 'success', message: 'Prato eliminado.' };
}
