'use client'

import { useActionState } from "react";
import { createCategory, FormState } from "@/src/features/meals/server/actions";
import { FormField, FormMessage, inputClassName, SubmitButton } from "./FormControls";

const initialState: FormState = { status: 'idle', message: '' };

export const CategoryForm = () => {
    const [state, formAction] = useActionState(createCategory, initialState);

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <FormField label="Nome da categoria" htmlFor="category-description">
                <input
                    id="category-description"
                    name="description"
                    required
                    maxLength={100}
                    placeholder="Ex.: Sobremesas"
                    defaultValue={state.fields?.description}
                    className={inputClassName}
                />
            </FormField>

            <div className="flex flex-wrap items-center gap-4">
                <SubmitButton label="Criar categoria" pendingLabel="A criar..." />
                <FormMessage state={state} />
            </div>
        </form>
    );
};
