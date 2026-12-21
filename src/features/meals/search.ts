// "Feijão" → ["feijao"]: sem acentos nem maiúsculas, partido em palavras
const words = (text: string) =>
    text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);

// Pesquisa pelas iniciais: cada palavra escrita tem de ser o início de uma palavra do nome
// ("arr cab" encontra "Arroz com carne de cabrito"); sem pesquisa, tudo corresponde
export const matchesSearch = (text: string, query: string) => {
    const typed = words(query);
    if (typed.length === 0) return true;
    const available = words(text);
    return typed.every((start) => available.some((word) => word.startsWith(start)));
};
