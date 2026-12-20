'use client'

import { Category } from "@/src/types/Category";
import { deleteCategory } from "@/src/features/meals/server/actions";
import { pluralize } from "@/src/utils/format";
import { CategoryForm } from "./CategoryForm";
import { ManagedListResult, ManagedRow, useManagedList } from "./ManagedList";

// A API elimina também os pratos da categoria: a confirmação tem de o dizer
const deleteQuestion = ({ description, meals }: Category) => {
    if (meals.length === 0) return `Eliminar a categoria "${description}"?`;
    const lost = meals.length === 1 ? 'o seu prato' : `os seus ${meals.length} pratos`;
    return `Eliminar a categoria "${description}" e ${lost}? Para ficar com algum prato, mude-o primeiro de categoria.`;
};

export const CategoryManager = ({ categories }: { categories: Category[] }) => {
    const { result, finish, close, row } = useManagedList();

    const confirmDelete = async (category: Category) => {
        const deleted = await deleteCategory(category.id);
        finish(deleted.status === 'success'
            ? { ...deleted, message: `Categoria "${category.description}" eliminada.` }
            : deleted);
    };

    return (
        <div className="flex flex-col gap-4">
            <ul>
                {categories.map((category) => (
                    <ManagedRow
                        key={category.id}
                        title={category.description}
                        subtitle={category.meals.length > 0
                            ? pluralize(category.meals.length, 'prato', 'pratos')
                            : 'Sem pratos'}
                        accessibleName={`categoria ${category.description}`}
                        {...row(category.id)}
                        editForm={<CategoryForm edited={{ category, onSaved: finish, onCancel: close }} />}
                        deleteQuestion={deleteQuestion(category)}
                        deleteLabel={category.meals.length > 0 ? 'Eliminar categoria e pratos' : 'Eliminar categoria'}
                        onDelete={() => confirmDelete(category)}
                    />
                ))}
            </ul>

            <ManagedListResult result={result} />
        </div>
    );
};
