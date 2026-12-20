'use client'

import { useActionState, useId } from "react";
import { Category } from "@/src/types/Category";
import { Meal } from "@/src/types/Meal";
import { createMeal, FormState, updateMeal } from "@/src/features/meals/server/actions";
import { mealImageUrl } from "@/src/features/meals/images";
import { FormField, FormMessage, inputClassName, secondaryButtonClassName, SubmitButton } from "./FormControls";
import { MealPhotoField } from "./MealPhotoField";

const initialState: FormState = { status: 'idle', message: '' };

type EditedMeal = {
    meal: Meal;
    categoryId: string;
    onSaved: (result: FormState) => void;
    onCancel: () => void;
};

type MealFormProps = {
    categories: Category[];
    // Prato a alterar; sem ele, o formulário cria um prato novo
    edited?: EditedMeal;
};

export const MealForm = ({ categories, edited }: MealFormProps) => {
    // O formulário de criar e o de alterar podem estar na mesma página
    const id = useId();
    const [state, formAction] = useActionState(
        async (previous: FormState, formData: FormData) => {
            if (!edited) return createMeal(previous, formData);

            const result = await updateMeal(edited.meal.id, previous, formData);
            if (result.status === 'success') edited.onSaved(result);
            return result;
        },
        initialState,
    );

    // Depois de um erro valem os dados enviados; antes disso, os do prato
    const values: Record<string, string | undefined> = state.fields ?? (edited ? {
        title: edited.meal.title,
        description: edited.meal.description,
        price: String(edited.meal.price),
        categoryId: edited.categoryId,
        badge: edited.meal.badge ?? '',
        details: edited.meal.details ?? '',
    } : {});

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
                <FormField label="Nome do prato" htmlFor={`${id}-title`}>
                    <input
                        id={`${id}-title`}
                        name="title"
                        required
                        placeholder="Ex.: Arroz com Carne de Vaca"
                        defaultValue={values.title}
                        className={inputClassName}
                    />
                </FormField>

                <FormField label="Categoria" htmlFor={`${id}-category`}>
                    {/* O React não reaplica o defaultValue de um <select> quando o formulário se repõe
                        após a action: a key recria-o com a categoria enviada */}
                    <select
                        key={values.categoryId ?? ''}
                        id={`${id}-category`}
                        name="categoryId"
                        required
                        defaultValue={values.categoryId ?? ''}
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

                <FormField label="Preço (Kz)" htmlFor={`${id}-price`}>
                    <input
                        id={`${id}-price`}
                        name="price"
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        placeholder="4500"
                        defaultValue={values.price}
                        className={inputClassName}
                    />
                </FormField>

                <FormField label="Destaque" htmlFor={`${id}-badge`} optional hint="Aparece com uma estrela junto ao prato.">
                    <input
                        id={`${id}-badge`}
                        name="badge"
                        placeholder="Ex.: Popular"
                        defaultValue={values.badge}
                        className={inputClassName}
                    />
                </FormField>
            </div>

            <FormField label="Descrição" htmlFor={`${id}-description`}>
                <textarea
                    id={`${id}-description`}
                    name="description"
                    required
                    rows={3}
                    placeholder="Descrição curta que aparece no menu"
                    defaultValue={values.description}
                    className={inputClassName}
                />
            </FormField>

            <FormField label="Detalhes" htmlFor={`${id}-details`} optional hint="O cliente vê-os ao abrir “Ingredientes e detalhes”.">
                <textarea
                    id={`${id}-details`}
                    name="details"
                    rows={3}
                    placeholder="Ingredientes, alergénios, acompanhamentos..."
                    defaultValue={values.details}
                    className={inputClassName}
                />
            </FormField>

            <FormField label="Fotografia" htmlFor={`${id}-image`} optional hint="JPG, PNG ou WebP, até 5 MB.">
                <MealPhotoField
                    id={`${id}-image`}
                    currentPhoto={mealImageUrl(edited?.meal.imageName ?? null)}
                    defaultRemoved={Boolean(values.removeImage)}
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
                    <SubmitButton label="Criar prato" pendingLabel="A criar..." />
                )}
                <FormMessage state={state} />
            </div>
        </form>
    );
};
