'use client'

import clsx from "clsx";
import { useRef } from "react";
import { MdClose } from "react-icons/md";

type MealSheetProps = {
    title: string;
    // Conteúdo da ficha, gerado no servidor (fotografia grande, detalhes)
    children: React.ReactNode;
};

// Ficha de um prato: um botão invisível cobre a linha do menu (o <li> tem de ser relative)
// e abre um <dialog> que sobe do fundo do ecrã no telemóvel e fica centrado em ecrãs maiores
export const MealSheet = ({ title, children }: MealSheetProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => dialogRef.current?.showModal()}
                className={clsx(
                    "absolute inset-0",
                    "rounded-lg",
                    "transition-colors hover:bg-text/[0.03] active:bg-text/[0.06]",
                )}>
                <span className="sr-only">Ver detalhes de {title}</span>
            </button>

            <dialog
                ref={dialogRef}
                aria-label={title}
                // Um clique fora do conteúdo (no fundo escurecido) fecha a ficha
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}
                className={clsx(
                    "w-full max-w-none max-h-[90dvh] sm:max-w-lg",
                    "m-0 mt-auto p-0 sm:m-auto",
                    "overflow-y-auto overscroll-contain",
                    "rounded-t-2xl sm:rounded-2xl",
                    "bg-surface text-text",
                    "backdrop:bg-black/60",
                    // Sobe ao abrir e desce ao fechar (display e overlay animam com transition-discrete)
                    "translate-y-full open:translate-y-0 starting:open:translate-y-full",
                    "transition-[translate,display,overlay] transition-discrete duration-200 ease-out",
                    "motion-reduce:transition-none",
                )}>
                <div className="flex justify-end px-3 pt-3">
                    <form method="dialog">
                        <button
                            type="submit"
                            className={clsx(
                                "inline-flex items-center gap-1",
                                "min-h-11 px-3",
                                "rounded-full",
                                "text-sm font-bold text-muted",
                                "transition-colors hover:text-text",
                            )}>
                            <MdClose aria-hidden size={20} />
                            Fechar
                        </button>
                    </form>
                </div>
                {children}
            </dialog>
        </>
    );
};
