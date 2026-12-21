'use client'

import clsx from "clsx";
import Link from "next/link";
import { MdAdd } from "react-icons/md";

import { Category } from "@/src/types/Category";
import { deleteCategory } from "@/src/features/meals/server/actions";
import { mealImageUrl } from "@/src/features/meals/images";
import { MealPlate } from "@/src/features/meals/components/MealPlate/MealPlate";
import { pluralize } from "@/src/utils/format";
import { AdminDialog } from "./AdminDialog";
import { CategoryForm } from "./CategoryForm";
import { primaryButtonClassName } from "./FormControls";
import { DeleteConfirm, ManagedListResult, RowActions, useManagedList } from "./ManagedList";

// A API elimina também os pratos da categoria: a confirmação tem de o dizer
const deleteQuestion = ({ description, meals }: Category) => {
    if (meals.length === 0) return `Eliminar a categoria "${description}"?`;
    const lost = meals.length === 1 ? 'o seu prato' : `os seus ${meals.length} pratos`;
    return `Eliminar a categoria "${description}" e ${lost}? Para ficar com algum prato, mude-o primeiro de categoria.`;
};

const headCellClassName = "pb-3 text-sm font-bold text-muted";

// Até três fotografias da categoria, sobrepostas como pratos na mesa
const PlateStack = ({ category }: { category: Category }) => {
    const photos = category.meals
        .map((meal) => mealImageUrl(meal.imageName))
        .filter((photo) => photo !== null)
        .slice(0, 3);
    if (photos.length === 0) return null;

    return (
        <span aria-hidden className="hidden py-1 pl-1 sm:flex">
            {photos.map((photo) => (
                <MealPlate key={photo} src={photo} size="thumb" className="-ml-4 first:ml-0" />
            ))}
        </span>
    );
};

export const CategoryTable = ({ categories }: { categories: Category[] }) => {
    const { dialog, open, result, show, close, finish } = useManagedList<Category>();

    const confirmDelete = async (category: Category) => {
        const deleted = await deleteCategory(category.id);
        finish(deleted.status === 'success'
            ? { ...deleted, message: `Categoria "${category.description}" eliminada.` }
            : deleted);
    };

    const editing = dialog?.mode === 'edit' ? dialog.item : null;
    const deleting = dialog?.mode === 'delete' ? dialog.item : null;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-muted">{pluralize(categories.length, 'categoria', 'categorias')}</p>
                <button type="button" onClick={() => show('create')} className={primaryButtonClassName}>
                    <MdAdd aria-hidden size={20} />
                    Nova categoria
                </button>
            </div>

            {categories.length === 0 ? (
                <p className="text-muted">
                    Ainda não há categorias. Crie a primeira, por exemplo Grelhados ou Bebidas, para poder juntar pratos.
                </p>
            ) : (
                <table className="w-full text-left">
                    <thead className="border-b border-line">
                        <tr>
                            <th scope="col" className={clsx(headCellClassName, "pr-4")}>Categoria</th>
                            <th scope="col" className={clsx(headCellClassName, "pr-4")}>Pratos</th>
                            <th scope="col" className={headCellClassName}>
                                <span className="sr-only">Ações</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((category) => (
                            <tr key={category.id} className="border-b border-line last:border-b-0">
                                <td className="py-4 pr-4 font-bold text-text">{category.description}</td>
                                <td className="py-4 pr-4">
                                    {category.meals.length > 0 ? (
                                        // Abre a tabela de pratos já filtrada por esta categoria
                                        <Link
                                            href={`/admin?categoria=${encodeURIComponent(category.id)}`}
                                            className="group inline-flex items-center gap-4">
                                            <PlateStack category={category} />
                                            <span className="text-sm font-bold text-text underline-offset-4 group-hover:text-primary-ink group-hover:underline">
                                                {pluralize(category.meals.length, 'prato', 'pratos')}
                                            </span>
                                        </Link>
                                    ) : (
                                        <span className="text-sm text-primary-ink">Sem pratos, não aparece no menu</span>
                                    )}
                                </td>
                                <td className="py-4">
                                    <RowActions
                                        accessibleName={`categoria ${category.description}`}
                                        onEdit={() => show('edit', category)}
                                        onDelete={() => show('delete', category)}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <ManagedListResult result={result} />

            <AdminDialog
                variant="compact"
                open={open && dialog?.mode !== 'delete'}
                onClose={close}
                title={editing ? 'Alterar categoria' : 'Nova categoria'}>
                {dialog && dialog.mode !== 'delete' && (
                    <CategoryForm
                        key={dialog.key}
                        edited={editing ?? undefined}
                        onSaved={finish}
                        onCancel={close}
                    />
                )}
            </AdminDialog>

            <AdminDialog
                variant="compact"
                open={open && dialog?.mode === 'delete'}
                onClose={close}
                title="Eliminar categoria">
                {deleting && (
                    <DeleteConfirm
                        key={dialog?.key}
                        question={deleteQuestion(deleting)}
                        label={deleting.meals.length > 0 ? 'Eliminar categoria e pratos' : 'Eliminar categoria'}
                        onDelete={() => confirmDelete(deleting)}
                        onCancel={close}
                    />
                )}
            </AdminDialog>
        </div>
    );
};
