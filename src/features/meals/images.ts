// Fotografias dos pratos: só formatos que o browser mostra e sem código activo (SVG e HTML ficam de fora)
const CONTENT_TYPES: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
};

// Ver serverActions.bodySizeLimit em next.config.ts
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// Antes de ser reduzida no browser (ver src/features/admin/compressImage.ts)
export const MAX_SOURCE_IMAGE_SIZE = 20 * 1024 * 1024; // 20MB

/** Content-Type a partir do nome do ficheiro, ou null se o nome ou o formato não forem aceites. */
export function imageContentType(fileName: string): string | null {
    const extension = /^[^/\\]+\.([a-z]+)$/i.exec(fileName)?.[1].toLowerCase();
    return (extension && CONTENT_TYPES[extension]) || null;
}

/** URL da fotografia nesta app (ver src/app/meal-images/[name]/route.ts), ou null se não houver. */
export function mealImageUrl(imageName: string | null): string | null {
    return imageName && imageContentType(imageName) ? `/meal-images/${encodeURIComponent(imageName)}` : null;
}
