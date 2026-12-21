'use client'

import clsx from "clsx";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MdAdd, MdOutlineAddAPhoto, MdSearch, MdStar } from "react-icons/md";

import { Category } from "@/src/types/Category";
import { Meal } from "@/src/types/Meal";
import { deleteMeal } from "@/src/features/meals/server/actions";
import { mealImageUrl } from "@/src/features/meals/images";
import { MealPlate } from "@/src/features/meals/components/MealPlate/MealPlate";
import { formatPrice, pluralize } from "@/src/utils/format";
import { AdminDialog } from "./AdminDialog";
import { inputClassName, primaryButtonClassName, secondaryButtonClassName } from "./FormControls";
import { DeleteConfirm, ManagedListResult, RowActions, useManagedList } from "./ManagedList";
import { MealForm } from "./MealForm";

type MealRow = { meal: Meal; category: Category };

// Procura sem distinguir maiúsculas nem acentos: "muamba" encontra "Muambá"
const normalize = (text: string) =>
    text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const headCellClassName = "pb-3 text-sm font-bold text-muted";

export const MealTable = ({ categories }: { categories: Category[] }) => {
    const searchParams = useSearchParams();
    const [query, setQuery] = useState('');
    const { dialog, open, result, show, close, finish } = useManagedList<MealRow>();

    const rows = categories.flatMap((category) => category.meals.map((meal) => ({ meal, category })));
    // O filtro vem do endereço (ex.: o link "3 pratos" da tabela de categorias); a categoria pode já não existir
    const activeCategory = categories.find((category) => category.id === searchParams.get('categoria')) ?? null;
    const search = normalize(query);
    const visibleRows = rows.filter(({ meal, category }) =>
        (!activeCategory || category.id === activeCategory.id)
        && (!search || normalize(meal.title).includes(search)));

    // replaceState atualiza o useSearchParams sem novo pedido; recarregar a página mantém o filtro
    const filterBy = (categoryId: string | null) => {
        window.history.replaceState(null, '', categoryId ? `?categoria=${encodeURIComponent(categoryId)}` : window.location.pathname);
    };

    const clearFilters = () => {
        setQuery('');
        filterBy(null);
    };

    const confirmDelete = async ({ meal }: MealRow) => {
        const deleted = await deleteMeal(meal.id);
        finish(deleted.status === 'success'
            ? { ...deleted, message: `Prato "${meal.title}" eliminado.` }
            : deleted);
    };

    const editing = dialog?.mode === 'edit' ? dialog.item : null;
    const deleting = dialog?.mode === 'delete' ? dialog.item : null;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-muted">
                    {pluralize(rows.length, 'prato', 'pratos')} em {pluralize(categories.length, 'categoria', 'categorias')}
                </p>
                <button
                    type="button"
                    disabled={categories.length === 0}
                    onClick={() => show('create')}
                    className={primaryButtonClassName}>
                    <MdAdd aria-hidden size={20} />
                    Novo prato
                </button>
            </div>

            {categories.length === 0 ? (
                <p className="text-muted">
                    Os pratos ficam dentro de categorias. <Link href="/admin/categorias" className="font-bold text-primary-ink underline">Crie primeiro uma categoria</Link>.
                </p>
            ) : rows.length === 0 ? (
                <p className="text-muted">Ainda não há pratos. Crie o primeiro com o botão Novo prato.</p>
            ) : (
                <>
                    <div className="flex flex-col gap-3">
                        <div className="relative max-w-sm">
                            <label htmlFor="meal-search" className="sr-only">Procurar prato</label>
                            <MdSearch aria-hidden size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                            <input
                                id="meal-search"
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Procurar prato"
                                className={clsx(inputClassName, "pl-11")}
                            />
                        </div>

                        <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
                            {[null, ...categories.filter((category) => category.meals.length > 0)].map((category) => {
                                const active = (category?.id ?? null) === (activeCategory?.id ?? null);
                                return (
                                    <button
                                        key={category?.id ?? 'all'}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => filterBy(category?.id ?? null)}
                                        className={clsx(
                                            "px-3.5 py-1.5",
                                            "rounded-full border",
                                            "text-sm font-bold",
                                            "transition-colors",
                                            active
                                                ? "border-primary bg-primary text-primary-contrast"
                                                : "border-line text-text hover:border-primary-ink hover:text-primary-ink",
                                        )}>
                                        {category ? category.description : 'Todas'}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {visibleRows.length === 0 ? (
                        <div className="flex flex-wrap items-center gap-4">
                            <p className="text-muted">Nenhum prato corresponde à pesquisa.</p>
                            <button type="button" onClick={clearFilters} className={secondaryButtonClassName}>
                                Limpar filtros
                            </button>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="border-b border-line">
                                <tr>
                                    <th scope="col" className={clsx(headCellClassName, "w-0 pr-4")}>
                                        <span className="sr-only">Fotografia</span>
                                    </th>
                                    <th scope="col" className={clsx(headCellClassName, "pr-4")}>Prato</th>
                                    <th scope="col" className={clsx(headCellClassName, "hidden pr-4 md:table-cell")}>Categoria</th>
                                    <th scope="col" className={clsx(headCellClassName, "hidden pr-4 text-right sm:table-cell")}>Preço</th>
                                    <th scope="col" className={headCellClassName}>
                                        <span className="sr-only">Ações</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleRows.map((row) => {
                                    const { meal, category } = row;
                                    const photo = mealImageUrl(meal.imageName);

                                    return (
                                        <tr key={meal.id} className="border-b border-line last:border-b-0">
                                            <td className="py-3 pr-3 sm:pr-4">
                                                {photo ? (
                                                    <MealPlate src={photo} size="thumb" className="m-1" />
                                                ) : (
                                                    // Sem fotografia: o círculo vazio abre logo o formulário para a juntar
                                                    <button
                                                        type="button"
                                                        aria-label={`Juntar fotografia a ${meal.title}`}
                                                        onClick={() => show('edit', row)}
                                                        className={clsx(
                                                            "m-1 flex items-center justify-center",
                                                            "size-12",
                                                            "rounded-full border-2 border-dashed border-line",
                                                            "text-muted",
                                                            "transition-colors hover:border-primary-ink hover:text-primary-ink",
                                                        )}>
                                                        <MdOutlineAddAPhoto aria-hidden size={20} />
                                                    </button>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <p className="font-bold text-text">{meal.title}</p>
                                                {meal.badge && (
                                                    <p className="inline-flex items-center gap-1 text-sm font-bold text-primary-ink">
                                                        <MdStar aria-hidden size={16} />
                                                        {meal.badge}
                                                    </p>
                                                )}
                                                {/* Em ecrãs estreitos a categoria e o preço passam para baixo do nome */}
                                                <p className="flex flex-wrap gap-x-3 text-sm md:hidden">
                                                    <span className="text-muted">{category.description}</span>
                                                    <span className="font-bold tabular-nums text-primary-ink sm:hidden">{formatPrice(meal.price)}</span>
                                                </p>
                                            </td>
                                            <td className="hidden py-3 pr-4 text-muted md:table-cell">{category.description}</td>
                                            <td className="hidden whitespace-nowrap py-3 pr-4 text-right font-bold tabular-nums text-primary-ink sm:table-cell">
                                                {formatPrice(meal.price)}
                                            </td>
                                            <td className="py-3">
                                                <RowActions
                                                    accessibleName={meal.title}
                                                    onEdit={() => show('edit', row)}
                                                    onDelete={() => show('delete', row)}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </>
            )}

            <ManagedListResult result={result} />

            <AdminDialog
                open={open && dialog?.mode !== 'delete'}
                onClose={close}
                title={editing ? 'Alterar prato' : 'Novo prato'}>
                {dialog && dialog.mode !== 'delete' && (
                    <MealForm
                        key={dialog.key}
                        categories={categories}
                        edited={editing ? { meal: editing.meal, categoryId: editing.category.id } : undefined}
                        defaultCategoryId={activeCategory?.id}
                        onSaved={finish}
                        onCancel={close}
                    />
                )}
            </AdminDialog>

            <AdminDialog
                variant="compact"
                open={open && dialog?.mode === 'delete'}
                onClose={close}
                title="Eliminar prato">
                {deleting && (
                    <DeleteConfirm
                        key={dialog?.key}
                        question={`Eliminar "${deleting.meal.title}"? O prato deixa de aparecer no menu.`}
                        label="Eliminar prato"
                        onDelete={() => confirmDelete(deleting)}
                        onCancel={close}
                    />
                )}
            </AdminDialog>
        </div>
    );
};
