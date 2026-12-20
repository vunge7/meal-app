'use client'

import clsx from "clsx";
import { useState } from "react";

import { FormState } from "@/src/features/meals/server/actions";
import { FormMessage, secondaryButtonClassName, SubmitButton } from "./FormControls";

type RowMode = 'edit' | 'delete';

const idle: FormState = { status: 'idle', message: '' };

/** Estado de uma lista em que se altera ou elimina um item de cada vez. */
export function useManagedList() {
    const [open, setOpen] = useState<{ id: string; mode: RowMode } | null>(null);
    // Fica na lista e não na linha, que desaparece quando o item é eliminado
    const [result, setResult] = useState<FormState>(idle);

    return {
        result,
        close: () => setOpen(null),
        finish: (newResult: FormState) => {
            setResult(newResult);
            setOpen(null);
        },
        // Propriedades de abrir e fechar para a linha de um item
        row: (id: string) => {
            const mode = open?.id === id ? open.mode : null;
            return {
                mode,
                onClose: () => setOpen(null),
                onToggle: (newMode: RowMode) => {
                    setResult(idle);
                    setOpen(mode === newMode ? null : { id, mode: newMode });
                },
            };
        },
    };
}

type ManagedRowProps = {
    title: string;
    subtitle: string;
    // Nome lido pelos leitores de ecrã nos botões, ex.: "Alterar Frango"
    accessibleName: string;
    mode: RowMode | null;
    onToggle: (mode: RowMode) => void;
    onClose: () => void;
    editForm: React.ReactNode;
    deleteQuestion: string;
    deleteLabel: string;
    onDelete: () => Promise<void>;
};

// Uma linha com os botões Alterar e Eliminar; o formulário e a confirmação abrem por baixo
export const ManagedRow = ({
    title,
    subtitle,
    accessibleName,
    mode,
    onToggle,
    onClose,
    editForm,
    deleteQuestion,
    deleteLabel,
    onDelete,
}: ManagedRowProps) => {
    return (
        <li className="py-4 border-b border-line last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="font-bold text-text">{title}</p>
                    <p className="text-sm tabular-nums text-muted">{subtitle}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        aria-expanded={mode === 'edit'}
                        aria-label={`Alterar ${accessibleName}`}
                        onClick={() => onToggle('edit')}
                        className={secondaryButtonClassName}>
                        Alterar
                    </button>
                    <button
                        type="button"
                        aria-expanded={mode === 'delete'}
                        aria-label={`Eliminar ${accessibleName}`}
                        onClick={() => onToggle('delete')}
                        className={secondaryButtonClassName}>
                        Eliminar
                    </button>
                </div>
            </div>

            {mode === 'edit' && <div className="mt-4">{editForm}</div>}

            {mode === 'delete' && (
                <form action={onDelete} className="mt-4 flex flex-wrap items-center gap-3">
                    <p className="w-full text-sm text-text">{deleteQuestion}</p>
                    <SubmitButton danger label={deleteLabel} pendingLabel="A eliminar..." />
                    <button type="button" onClick={onClose} className={secondaryButtonClassName}>
                        Cancelar
                    </button>
                </form>
            )}
        </li>
    );
};

// Presa ao fundo do ecrã: a lista pode ser longa e o resultado tem de se ver
export const ManagedListResult = ({ result }: { result: FormState }) => {
    if (result.status === 'idle') return null;

    return (
        <div className={clsx(
            "sticky bottom-4 self-start",
            "px-4 py-2.5",
            "rounded-lg border border-line",
            "bg-background",
        )}>
            <FormMessage state={result} />
        </div>
    );
};
