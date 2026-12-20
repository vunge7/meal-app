'use client'

import { useActionState, useId } from "react";
import { Category } from "@/src/types/Category";
import { createCategory, FormState, updateCategory } from "@/src/features/meals/server/actions";
import { FormField, FormMessage, inputClassName, secondaryButtonClassName, SubmitButton } from "./FormControls";

const initialState: FormState = { status: 'idle', message: '' };

type EditedCategory = {
    category: Category;
    onSaved: (result: FormState) => void;
    onCancel: () => void;
};

// Com `edited` altera essa categoria; sem ele, cria uma nova
export const CategoryForm = ({ edited }: { edited?: EditedCategory }) => {
    // O formulário de criar e o de alterar podem estar na mesma página
    const id = useId();
    const [state, formAction] = useActionState(
        async (previous: FormState, formData: FormData) => {
            if (!edited) return createCategory(previous, formData);

            const result = await updateCategory(edited.category.id, previous, formData);
            if (result.status === 'success') edited.onSaved(result);
            return result;
        },
        initialState,
    );

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <FormField label="Nome da categoria" htmlFor={id}>
                <input
                    id={id}
                    name="description"
                    required
                    maxLength={100}
                    placeholder="Ex.: Sobremesas"
                    defaultValue={state.fields?.description ?? edited?.category.description}
                    className={inputClassName}
                />
            </FormField>

            <div className="flex flex-wrap items-center gap-4">
                {edited ? (
                    <>
                        <SubmitButton label="Guardar alterações" pendingLabel="A guardar..." />
                        <button type="button" onClick={edited.onCancel} className={secondaryButtonClassName}>
                            Cancelar
                        </button>
                    </>
                ) : (
                    <SubmitButton label="Criar categoria" pendingLabel="A criar..." />
                )}
                <FormMessage state={state} />
            </div>
        </form>
    );
};
