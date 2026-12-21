'use client'

import clsx from "clsx";
import { MdClose } from "react-icons/md";

type BottomSheetProps = {
    ref: React.Ref<HTMLDialogElement>;
    label: string;
    children: React.ReactNode;
};

// <dialog> que sobe do fundo do ecrã no telemóvel e fica centrado em ecrãs maiores.
// Abre-se com ref.current.showModal(); um clique no fundo escurecido fecha-o
export const BottomSheet = ({ ref, label, children }: BottomSheetProps) => {
    return (
        <dialog
            ref={ref}
            aria-label={label}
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
    );
};
