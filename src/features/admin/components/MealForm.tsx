'use client'

import { useActionState } from "react";
import { Category } from "@/src/types/Category";
import { createMeal, FormState } from "@/src/features/meals/server/actions";
import { FormField, FormMessage, inputClassName, SubmitButton } from "./FormControls";

const initialState: FormState = { status: 'idle', message: '' };

export const MealForm = ({ categories }: { categories: Category[] }) => {
    const [state, formAction] = useActionState(createMeal, initialState);

    if (categories.length === 0) {
        return (
            <p className="text-sm text-muted">
                Crie primeiro uma categoria para poder adicionar pratos.
            </p>
        );
    }

    return (
        <form action={formAction} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Nome do prato" htmlFor="meal-title">
                    <input
                        id="meal-title"
                        name="title"
                        required
                        placeholder="Ex.: Arroz com Carne de Vaca"
                        defaultValue={state.fields?.title}
                        className={inputClassName}
                    />
                </FormField>

                <FormField label="Categoria" htmlFor="meal-category">
                    {/* O React não reaplica o defaultValue de um <select> quando o formulário se repõe
                        após a action: a key recria-o com a categoria enviada */}
                    <select
                        key={state.fields?.categoryId ?? ''}
                        id="meal-category"
                        name="categoryId"
                        required
                        defaultValue={state.fields?.categoryId ?? ''}
                        className={inputClassName}
                    >
                        <option value="" disabled>Selecione uma categoria</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.description}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField label="Preço (Kz)" htmlFor="meal-price">
                    <input
                        id="meal-price"
                        name="price"
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        placeholder="4500"
                        defaultValue={state.fields?.price}
                        className={inputClassName}
                    />
                </FormField>

                <FormField label="Destaque" htmlFor="meal-badge" optional hint="Aparece com uma estrela junto ao prato.">
                    <input
                        id="meal-badge"
                        name="badge"
                        placeholder="Ex.: Popular"
                        defaultValue={state.fields?.badge}
                        className={inputClassName}
                    />
                </FormField>
            </div>

            <FormField label="Descrição" htmlFor="meal-description">
                <textarea
                    id="meal-description"
                    name="description"
                    required
                    rows={3}
                    placeholder="Descrição curta que aparece no menu"
                    defaultValue={state.fields?.description}
                    className={inputClassName}
                />
            </FormField>

            <FormField label="Detalhes" htmlFor="meal-details" optional hint="O cliente vê-os ao abrir “Ingredientes e detalhes”.">
                <textarea
                    id="meal-details"
                    name="details"
                    rows={3}
                    placeholder="Ingredientes, alergénios, acompanhamentos..."
                    defaultValue={state.fields?.details}
                    className={inputClassName}
                />
            </FormField>

            <FormField label="Imagem" htmlFor="meal-image" optional hint="JPG, PNG ou WebP, até 5 MB.">
                <input
                    id="meal-image"
                    name="image"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    className={inputClassName}
                />
            </FormField>

            <div className="flex flex-wrap items-center gap-4">
                <SubmitButton label="Criar prato" pendingLabel="A criar..." />
                <FormMessage state={state} />
            </div>
        </form>
    );
};
