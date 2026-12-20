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
    "file:mr-4 file:rounded-full file:border-0 file:bg-surface file:px-4 file:py-1.5 file:font-bold file:text-text",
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

// Botão de envio: fica desativado enquanto a Server Action corre
export const SubmitButton = ({ label, pendingLabel }: { label: string; pendingLabel: string }) => {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className={clsx(
                "px-5 py-2.5",
                "rounded-full",
                "bg-primary",
                "text-sm font-bold text-primary-contrast",
                "transition-opacity hover:bg-primary/90 disabled:opacity-60",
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
