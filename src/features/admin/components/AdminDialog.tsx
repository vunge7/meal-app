'use client'

import clsx from "clsx";
import { useId, useLayoutEffect, useRef } from "react";
import { MdClose } from "react-icons/md";

type AdminDialogProps = {
    open: boolean;
    // Chamado quando o diálogo fecha por qualquer via: Fechar, Esc ou o próprio formulário
    onClose: () => void;
    title: string;
    // panel: painel lateral (sobe do fundo no telemóvel); compact: pequeno e centrado
    variant?: 'panel' | 'compact';
    children: React.ReactNode;
};

// <dialog> nativo da gestão. O conteúdo fica montado depois de fechar, para a animação de saída;
// quem o usa dá-lhe uma key nova em cada abertura para os formulários começarem limpos.
// Um clique fora não fecha: perdia-se o que já foi escrito no formulário.
export const AdminDialog = ({ open, onClose, title, variant = 'panel', children }: AdminDialogProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    // A limpeza também corre quando o Next esconde a página ao navegar (Activity):
    // fecha o modal, que de outro modo deixava o resto da página inerte
    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) return;
        if (!dialog.open) dialog.showModal();
        return () => dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={onClose}
            className={clsx(
                "p-0",
                "overflow-y-auto overscroll-contain",
                "bg-surface text-text",
                "backdrop:bg-black/60",
                "transition-discrete duration-200 ease-out",
                "motion-reduce:transition-none",
                variant === 'panel' ? [
                    "w-full max-w-none max-h-[92dvh] sm:h-dvh sm:max-h-none sm:max-w-xl",
                    "m-0 mt-auto sm:mt-0 sm:ml-auto",
                    "rounded-t-2xl sm:rounded-none sm:rounded-l-2xl",
                    // Sobe do fundo no telemóvel e entra pela direita em ecrãs maiores
                    "max-sm:translate-y-full max-sm:open:translate-y-0 max-sm:starting:open:translate-y-full",
                    "sm:translate-x-full sm:open:translate-x-0 sm:starting:open:translate-x-full",
                    "transition-[translate,display,overlay]",
                ] : [
                    "w-[calc(100%-2rem)] max-w-md",
                    "m-auto",
                    "rounded-2xl",
                    "opacity-0 open:opacity-100 starting:open:opacity-0",
                    "transition-[opacity,display,overlay]",
                ],
            )}>
            <div className={clsx(
                "sticky top-0 z-10",
                "flex items-center justify-between gap-4",
                "px-5 py-4 sm:px-7",
                "bg-surface",
                variant === 'panel' && "border-b border-line",
            )}>
                <h2 id={titleId} className="font-display text-2xl text-text">{title}</h2>
                <button
                    type="button"
                    onClick={() => dialogRef.current?.close()}
                    className={clsx(
                        "inline-flex items-center gap-1",
                        "min-h-11 px-3 -mr-3",
                        "rounded-full",
                        "text-sm font-bold text-muted",
                        "transition-colors hover:text-text",
                    )}>
                    <MdClose aria-hidden size={20} />
                    Fechar
                </button>
            </div>
            <div className={clsx(
                "px-5 sm:px-7",
                variant === 'panel' ? "py-6" : "pb-6",
            )}>
                {children}
            </div>
        </dialog>
    );
};
