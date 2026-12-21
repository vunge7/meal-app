'use client'

import clsx from "clsx";
import { useSyncExternalStore } from "react";
import { MdDarkMode, MdLightMode } from "react-icons/md";

import { Theme, THEME_STORAGE_KEY } from "@/src/utils/theme";

const readTheme = (): Theme =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

// Reage a mudanças do atributo data-theme no <html>
const subscribe = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
};

export const ThemeToggle = () => {
    // No servidor não se sabe o tema; o ícone certo é escolhido por CSS (variante light:)
    const theme = useSyncExternalStore(subscribe, readTheme, () => null);
    const isLight = theme === 'light';

    const toggle = () => {
        const next: Theme = readTheme() === 'light' ? 'dark' : 'light';
        document.documentElement.dataset.theme = next;
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Sem localStorage (modo privado): o tema muda só nesta página
        }
    };

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label="Tema claro"
            aria-pressed={theme === null ? undefined : isLight}
            title={isLight ? 'Mudar para tema escuro' : 'Mudar para tema claro'}
            className={clsx(
                "grid place-items-center",
                "size-9",
                "rounded-full",
                "text-muted",
                "transition-colors hover:bg-surface hover:text-text",
            )}>
            <MdLightMode aria-hidden size={20} className="light:hidden" />
            <MdDarkMode aria-hidden size={20} className="hidden light:block" />
        </button>
    );
};
