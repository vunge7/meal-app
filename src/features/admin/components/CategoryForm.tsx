'use client'

import { useActionState, useId } from "react";
import { Category } from "@/src/types/Category";
import { createCategory, FormState, updateCategory } from "@/src/features/meals/server/actions";
import { FormField, FormMessage, inputClassName, secondaryButtonClassName, SubmitButton } from "./FormControls";

const initialState: FormState = { status: 'idle', message: '' };

type CategoryFormProps = {
    // Categoria a alterar; sem ela, o formulário cria uma nova
    edited?: Category;
    // Depois de guardar, com a mensagem a mostrar
    onSaved: (result: FormState) => void;
    onCancel: () => void;
};

export const CategoryForm = ({ edited, onSaved, onCancel }: CategoryFormProps) => {
    const id = useId();
    const [state, formAction] = useActionState(
        async (previous: FormState, formData: FormData) => {
            const result = edited
                ? await updateCategory(edited.id, previous, formData)
                : await createCategory(previous, formData);
            if (result.status === 'success') onSaved(result);
            return result;
        },
        initialState,
    );

    return (
        <form action={formAction} className="flex flex-col gap-5">
            <FormField
                label="Nome da categoria"
                htmlFor={id}
                hint={edited ? undefined : "As categorias organizam o menu, por exemplo Grelhados ou Bebidas."}>
                <input
                    id={id}
                    name="description"
                    required
                    maxLength={100}
                    placeholder="Ex.: Sobremesas"
                    defaultValue={state.fields?.description ?? edited?.description}
                    className={inputClassName}
                />
            </FormField>

            <div className="flex flex-wrap items-center gap-4">
                {edited
                    ? <SubmitButton label="Guardar alterações" pendingLabel="A guardar..." />
                    : <SubmitButton label="Criar categoria" pendingLabel="A criar..." />}
                <button type="button" onClick={onCancel} className={secondaryButtonClassName}>
                    Cancelar
                </button>
                <FormMessage state={state} />
            </div>
        </form>
    );
};
