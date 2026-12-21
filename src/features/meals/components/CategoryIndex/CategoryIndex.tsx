'use client'

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { ANCHOR_PREFIX, categoryAnchor } from "../../anchors";
import { matchesSearch } from "../../search";
import { useMenuSearch } from "../MenuSearch/MenuSearch";

type CategoryLink = {
    id: string;
    label: string;
    // Nomes dos pratos, para contar os que correspondem à pesquisa
    titles: string[];
};

// Barra das categorias (a única zona fixa do menu): destaca a secção que está a ser lida.
// Com uma pesquisa, mostra só as categorias com pratos encontrados
export const CategoryIndex = ({ categories }: { categories: CategoryLink[] }) => {
    const { query } = useMenuSearch();
    const [active, setActive] = useState(categories[0]?.id);
    const links = categories
        .map(({ id, label, titles }) => ({
            id,
            label,
            count: titles.filter((title) => matchesSearch(title, query)).length,
        }))
        .filter(({ count }) => count > 0);
    const listRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (visible) setActive(visible.target.id.slice(ANCHOR_PREFIX.length));
            },
            { rootMargin: '-35% 0px -60% 0px' },
        );
        categories.forEach(({ id }) => {
            const section = document.getElementById(categoryAnchor(id));
            if (section) observer.observe(section);
        });
        return () => observer.disconnect();
    }, [categories]);

    // No telemóvel a barra não cabe toda: centra a categoria activa (scrollIntoView mexeria também no scroll vertical)
    useEffect(() => {
        const list = listRef.current;
        const link = list?.querySelector<HTMLElement>('[aria-current]');
        if (!list || !link) return;
        const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        list.scrollTo({
            left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
            behavior: smooth ? 'smooth' : 'auto',
        });
    }, [active]);

    // A pesquisa não encontrou nada: o SearchEmpty explica
    if (links.length === 0) return null;

    return (
        <nav
            aria-label="Categorias do menu"
            className={clsx(
                "sticky top-0 z-30",
                "mt-3 -mx-4 px-4 py-1 sm:-mx-6 sm:px-6",
                "border-b border-line",
                "bg-background/95",
                "backdrop-blur-md",
            )}>
            {/* relative: é a referência de offsetLeft das pastilhas; p-1.5 deixa espaço para o anel de foco */}
            <ul
                ref={listRef}
                className={clsx(
                    "relative flex gap-2",
                    "-mx-1.5 p-1.5",
                    "overflow-x-auto",
                    "[scrollbar-width:none]",
                )}>
                {links.map(({ id, label, count }) => {
                    const current = id === active;
                    return (
                        <li key={id} className="shrink-0">
                            <a
                                href={`#${categoryAnchor(id)}`}
                                onClick={() => setActive(id)}
                                aria-current={current ? 'true' : undefined}
                                className={clsx(
                                    "flex items-center gap-2",
                                    "min-h-11 px-4",
                                    "rounded-full",
                                    "text-sm font-bold whitespace-nowrap",
                                    "transition-colors",
                                    current
                                        ? "bg-primary text-primary-contrast"
                                        : "bg-surface text-muted ring-1 ring-inset ring-line hover:text-text",
                                )}>
                                {label}
                                <span className={clsx(
                                    "font-semibold tabular-nums",
                                    current ? "text-primary-contrast/70" : "text-muted/70",
                                )}>
                                    {count}
                                </span>
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};
