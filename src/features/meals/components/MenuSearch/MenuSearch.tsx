'use client'

import clsx from "clsx";
import { createContext, use, useState } from "react";
import { MdClose, MdSearch } from "react-icons/md";

import { matchesSearch } from "../../search";

type MenuSearch = {
    query: string;
    setQuery: (query: string) => void;
};

const MenuSearchContext = createContext<MenuSearch>({ query: '', setQuery: () => {} });

export const useMenuSearch = () => use(MenuSearchContext);

// Guarda o que o cliente escreveu; o menu (gerado no servidor) fica dentro como children
export const MenuSearchProvider = ({ children }: { children: React.ReactNode }) => {
    const [query, setQuery] = useState('');
    return <MenuSearchContext value={{ query, setQuery }}>{children}</MenuSearchContext>;
};

export const MenuSearchField = () => {
    const { query, setQuery } = useMenuSearch();

    return (
        // Enter fecha o teclado do telemóvel; os resultados já estão à vista
        <form
            role="search"
            onSubmit={(event) => {
                event.preventDefault();
                (document.activeElement as HTMLElement | null)?.blur();
            }}
            className="relative mt-6">
            <MdSearch
                aria-hidden
                size={22}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Pesquisar no menu"
                placeholder="Procurar prato, ex.: arroz, frango…"
                autoComplete="off"
                enterKeyHint="search"
                className={clsx(
                    "w-full min-h-12 pr-12 pl-12",
                    "rounded-full",
                    "border border-line",
                    "bg-surface text-text placeholder:text-muted",
                    // text-base: abaixo de 16px o iPhone faz zoom ao escrever
                    "text-base",
                    "transition-colors focus:border-primary-ink [&::-webkit-search-cancel-button]:hidden",
                )}
            />
            {query && (
                <button
                    type="button"
                    onClick={() => setQuery('')}
                    className={clsx(
                        "absolute top-1/2 right-1 -translate-y-1/2",
                        "grid size-11 place-items-center",
                        "rounded-full",
                        "text-muted",
                        "transition-colors hover:text-text",
                    )}>
                    <MdClose aria-hidden size={20} />
                    <span className="sr-only">Limpar pesquisa</span>
                </button>
            )}
        </form>
    );
};

// Linha de um prato: some quando o nome não corresponde à pesquisa
export const SearchableMeal = ({ title, ...props }: React.ComponentProps<'li'> & { title: string }) => {
    const { query } = useMenuSearch();
    return <li {...props} hidden={!matchesSearch(title, query)} />;
};

// Secção de uma categoria: some quando nenhum dos seus pratos corresponde
export const SearchableSection = ({ titles, ...props }: React.ComponentProps<'section'> & { titles: string[] }) => {
    const { query } = useMenuSearch();
    return <section {...props} hidden={!titles.some((title) => matchesSearch(title, query))} />;
};

export const SearchEmpty = ({ titles }: { titles: string[] }) => {
    const { query, setQuery } = useMenuSearch();
    if (titles.some((title) => matchesSearch(title, query))) return null;

    return (
        <div aria-live="polite" className="py-10">
            <p className="font-display text-2xl text-text">Nenhum prato encontrado.</p>
            <p className="mt-2 text-muted">
                Não há pratos com “{query.trim()}”.{' '}
                <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="font-bold text-primary-ink hover:underline">
                    Ver o menu todo
                </button>
            </p>
        </div>
    );
};
