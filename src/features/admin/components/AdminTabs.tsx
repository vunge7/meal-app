'use client'

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
    { href: '/admin', label: 'Pratos' },
    { href: '/admin/categorias', label: 'Categorias' },
];

// As duas páginas da gestão; o separador da página aberta fica sublinhado a dourado
export const AdminTabs = () => {
    const pathname = usePathname();

    return (
        <nav aria-label="Gestão do menu" className="mb-8 flex gap-6 border-b border-line">
            {TABS.map(({ href, label }) => {
                const current = pathname === href;
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={current ? 'page' : undefined}
                        className={clsx(
                            "-mb-px pb-3",
                            "border-b-2",
                            "font-display text-xl",
                            "transition-colors",
                            current
                                ? "border-primary text-text"
                                : "border-transparent text-muted hover:text-text",
                        )}>
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
};
