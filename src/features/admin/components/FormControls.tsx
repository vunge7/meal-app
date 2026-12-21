'use client'

import clsx from "clsx";
import { useFormStatus } from "react-dom";
import { MdCheckCircle, MdError } from "react-icons/md";
import { FormState } from "@/src/features/meals/server/actions";

// Estilo partilhado pelos inputs, selects e textareas dos formulários de admin
export const inputClassName = clsx(
    "w-full",
    "px-4 py-2.5",
    "rounded-lg border border-line",
    "bg-background",
    "text-text placeholder:text-muted/60",
    "outline-none transition-colors focus:border-primary-ink focus:ring-2 focus:ring-primary/30",
);

// Botões secundários (alterar, cancelar...)
export const secondaryButtonClassName = clsx(
    "px-4 py-2",
    "rounded-full border border-line",
    "text-sm font-bold text-text",
    "transition-colors hover:border-primary-ink hover:text-primary-ink disabled:opacity-60",
);

// Ação principal da página (novo prato, nova categoria)
export const primaryButtonClassName = clsx(
    "inline-flex items-center gap-1.5",
    "px-5 py-2.5",
    "rounded-full",
    "bg-primary text-primary-contrast",
    "text-sm font-bold",
    "transition-opacity hover:bg-primary/90 disabled:opacity-60",
);

type FormFieldProps = {
    label: string;
    htmlFor: string;
    optional?: boolean;
    hint?: string;
    children: React.ReactNode;
};

export const FormField = ({ label, htmlFor, optional = false, hint, children }: FormFieldProps) => {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={htmlFor} className="text-sm font-bold text-text">
                {label}
                {optional && <span className="ml-1.5 font-normal text-muted">opcional</span>}
            </label>
            {children}
            {hint && <p className="text-xs text-muted">{hint}</p>}
        </div>
    );
};

type SubmitButtonProps = {
    label: string;
    pendingLabel: string;
    // Para ações que eliminam dados
    danger?: boolean;
};

// Botão de envio: fica desativado enquanto a Server Action corre
export const SubmitButton = ({ label, pendingLabel, danger = false }: SubmitButtonProps) => {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className={clsx(
                "px-5 py-2.5",
                "rounded-full",
                "text-sm font-bold",
                "transition-opacity disabled:opacity-60",
                danger
                    ? "bg-danger text-background hover:bg-danger/90"
                    : "bg-primary text-primary-contrast hover:bg-primary/90",
            )}>
            {pending ? pendingLabel : label}
        </button>
    );
};

// Mensagem de sucesso/erro devolvida pela Server Action
export const FormMessage = ({ state }: { state: FormState }) => {
    if (state.status === 'idle') return null;

    const success = state.status === 'success';

    return (
        <p
            aria-live="polite"
            className={clsx(
                "inline-flex items-center gap-1.5",
                "text-sm font-semibold",
                success ? "text-success" : "text-danger",
            )}>
            {success ? <MdCheckCircle aria-hidden size={18} /> : <MdError aria-hidden size={18} />}
            {state.message}
        </p>
    );
};
