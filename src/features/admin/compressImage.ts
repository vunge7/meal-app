// Reduz a fotografia no browser antes de a enviar: as do telemóvel têm vários MB e
// passavam inteiras pela Server Action, pela API e pelo MinIO. No menu, o prato maior
// mostra-a com 512 px; 1600 px chegam e sobram.
const MAX_SIDE = 1600;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Versão WebP (ou JPEG) reduzida da fotografia, ou o próprio ficheiro se já for mais pequeno. */
export async function compressImage(file: File): Promise<File> {
    // createImageBitmap aplica a orientação EXIF: as fotografias ao alto não ficam deitadas
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext('2d');
    if (!context) {
        bitmap.close();
        return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    let blob = await toBlob(canvas, 'image/webp', 0.82);
    // O Safari antigo não gera WebP e devolve PNG: usa-se JPEG, com fundo branco onde havia transparência
    if (blob?.type !== 'image/webp') {
        context.globalCompositeOperation = 'destination-over';
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        blob = await toBlob(canvas, 'image/jpeg', 0.85);
    }
    if (!blob || blob.size >= file.size) return file;

    // A extensão tem de corresponder ao formato (ver imageContentType)
    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]*$/, '') || 'fotografia';
    return new File([blob], `${baseName}.${extension}`, { type: blob.type, lastModified: Date.now() });
}
