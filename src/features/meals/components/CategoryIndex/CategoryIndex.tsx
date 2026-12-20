'use client'

import clsx from "clsx";
import { useEffect, useState } from "react";
import { ANCHOR_PREFIX, categoryAnchor } from "../../anchors";

type CategoryLink = {
    id: string;
    label: string;
    count: number;
};

// Índice das categorias: destaca a secção que está a ser lida
export const CategoryIndex = ({ categories }: { categories: CategoryLink[] }) => {
    const [active, setActive] = useState(categories[0]?.id);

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

    return (
        <nav
            aria-label="Categorias do menu"
            className={clsx(
                "sticky top-16 z-30 lg:top-24 lg:self-start",
                "-mx-4 px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:p-0",
                "border-b border-line lg:border-0",
                "bg-background/95 lg:bg-transparent",
                "backdrop-blur-md lg:backdrop-blur-none",
            )}>
            <ul className={clsx(
                "flex gap-2 lg:flex-col lg:gap-1",
                "overflow-x-auto lg:overflow-visible",
                "[scrollbar-width:none]",
            )}>
                {categories.map(({ id, label, count }) => {
                    const current = id === active;
                    return (
                        <li key={id} className="shrink-0">
                            <a
                                href={`#${categoryAnchor(id)}`}
                                onClick={() => setActive(id)}
                                aria-current={current ? 'true' : undefined}
                                className={clsx(
                                    "flex items-center justify-between gap-3",
                                    "px-3.5 py-1.5 lg:py-2",
                                    "rounded-full lg:rounded-lg",
                                    "text-sm font-bold whitespace-nowrap",
                                    "transition-colors",
                                    current
                                        ? "bg-primary text-primary-contrast"
                                        : "bg-surface text-muted ring-1 ring-line hover:text-text lg:bg-transparent lg:ring-0",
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
