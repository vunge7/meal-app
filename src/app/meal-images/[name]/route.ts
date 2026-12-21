// Fotografias dos pratos. O browser nunca chama a API, e a API envia-as como anexo
// (application/octet-stream): esta rota vai buscá-las e devolve-as como imagem.
import { imageContentType } from '@/src/features/meals/images';
import { API_BASE_URL } from '@/src/utils/api';

export async function GET(_request: Request, { params }: RouteContext<'/meal-images/[name]'>) {
    const { name } = await params;
    const contentType = imageContentType(name);
    if (!contentType) return new Response(null, { status: 404 });

    try {
        const response = await fetch(`${API_BASE_URL}/files/download/${encodeURIComponent(name)}`, { cache: 'no-store' });
        if (!response.ok) return new Response(null, { status: 404 });

        return new Response(response.body, {
            headers: {
                'Content-Type': contentType,
                'X-Content-Type-Options': 'nosniff',
                // O nome é um UUID gerado em cada envio: o conteúdo nunca muda
                'Cache-Control': 'public, max-age=31536000, immutable',
            },
        });
    } catch (error) {
        console.error('Fotografia indisponível:', error);
        return new Response(null, { status: 502 });
    }
}
