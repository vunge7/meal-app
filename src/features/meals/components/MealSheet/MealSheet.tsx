'use client'

import clsx from "clsx";
import { useRef } from "react";

import { BottomSheet } from "@/src/components/shared/BottomSheet";

type MealSheetProps = {
    title: string;
    // Conteúdo da ficha, gerado no servidor (fotografia grande, detalhes)
    children: React.ReactNode;
};

// Ficha de um prato: um botão invisível cobre a linha do menu (o <li> tem de ser relative)
// e abre a ficha num BottomSheet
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

            <BottomSheet ref={dialogRef} label={title}>
                {children}
            </BottomSheet>
        </>
    );
};
