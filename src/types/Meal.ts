

export interface Meal{
    id: string,
    tag: string;
    title:string;
    badge: string | null;
    description: string;
    price:number;
    details: string;
    // Nome do ficheiro no MinIO; vazio ou null quando o prato não tem fotografia
    imageName: string | null;
    categgoryId: string;
}