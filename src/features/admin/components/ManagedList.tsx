'use client'

import clsx from "clsx";
import { useState } from "react";
import { MdDeleteOutline, MdEdit } from "react-icons/md";

import { FormState } from "@/src/features/meals/server/actions";
import { FormMessage, secondaryButtonClassName, SubmitButton } from "./FormControls";

type DialogMode = 'create' | 'edit' | 'delete';

const idle: FormState = { status: 'idle', message: '' };

/** Estado de uma tabela em que se cria, altera ou elimina um item de cada vez, num diálogo. */
export function useManagedList<T>() {
    // O item fica guardado depois de fechar: o diálogo ainda o mostra durante a animação de saída
    const [dialog, setDialog] = useState<{ mode: DialogMode; item: T | null; key: number } | null>(null);
    const [open, setOpen] = useState(false);
    // Fica na tabela e não no diálogo, que fecha quando a ação termina
    const [result, setResult] = useState<FormState>(idle);

    return {
        dialog,
        open,
        result,
        show: (mode: DialogMode, item: T | null = null) => {
            setResult(idle);
            // key nova em cada abertura: o formulário começa sem o erro da vez anterior
            setDialog((previous) => ({ mode, item, key: (previous?.key ?? 0) + 1 }));
            setOpen(true);
        },
        close: () => setOpen(false),
        finish: (newResult: FormState) => {
            setResult(newResult);
            setOpen(false);
        },
    };
}

const rowButtonClassName = clsx(
    "inline-flex items-center justify-center gap-1.5",
    "min-h-10 min-w-10 px-2.5 md:px-4",
    "rounded-full border border-line",
    "text-sm font-bold text-text",
    "transition-colors",
);

type RowActionsProps = {
    // Nome lido pelos leitores de ecrã nos botões, ex.: "Alterar Frango"
    accessibleName: string;
    onEdit: () => void;
    onDelete: () => void;
};

// No telemóvel ficam só os ícones; o nome continua nos aria-label
export const RowActions = ({ accessibleName, onEdit, onDelete }: RowActionsProps) => {
    return (
        <div className="flex justify-end gap-2">
            <button
                type="button"
                aria-label={`Alterar ${accessibleName}`}
                onClick={onEdit}
                className={clsx(rowButtonClassName, "hover:border-primary-ink hover:text-primary-ink")}>
                <MdEdit aria-hidden size={18} />
                <span aria-hidden className="hidden md:inline">Alterar</span>
            </button>
            <button
                type="button"
                aria-label={`Eliminar ${accessibleName}`}
                onClick={onDelete}
                className={clsx(rowButtonClassName, "hover:border-danger hover:text-danger")}>
                <MdDeleteOutline aria-hidden size={18} />
                <span aria-hidden className="hidden md:inline">Eliminar</span>
            </button>
        </div>
    );
};

type DeleteConfirmProps = {
    question: string;
    label: string;
    onDelete: () => Promise<void>;
    onCancel: () => void;
};

// Conteúdo do diálogo de eliminar
export const DeleteConfirm = ({ question, label, onDelete, onCancel }: DeleteConfirmProps) => {
    return (
        <form action={onDelete} className="flex flex-col gap-5">
            <p className="text-text">{question}</p>
            <div className="flex flex-wrap gap-3">
                <SubmitButton danger label={label} pendingLabel="A eliminar..." />
                <button type="button" onClick={onCancel} className={secondaryButtonClassName}>
                    Cancelar
                </button>
            </div>
        </form>
    );
};

// Presa ao fundo do ecrã: a tabela pode ser longa e o resultado tem de se ver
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
