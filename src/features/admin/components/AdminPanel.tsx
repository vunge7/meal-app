import clsx from "clsx";
import Link from "next/link";

import { getSession } from "@/src/features/auth/server/session";
import { getCategories } from "@/src/features/meals/server/queries";
import { pluralize } from "@/src/utils/format";
import { categoryAnchor } from "@/src/features/meals/anchors";
import { CategoryForm } from "./CategoryForm";
import { CategoryManager } from "./CategoryManager";
import { MealForm } from "./MealForm";
import { MealManager } from "./MealManager";

type AdminSectionProps = {
    title: string;
    description?: string;
    children: React.ReactNode;
};

const AdminSection = ({ title, description, children }: AdminSectionProps) => {
    return (
        <section className={clsx(
            "p-5 md:p-7",
            "rounded-2xl border border-line",
            "bg-surface",
        )}>
            <h2 className="font-display text-2xl text-text">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            <div className="mt-6">{children}</div>
        </section>
    );
};

// Server Component: busca as categorias (com cache) para o seletor e a lista
export async function AdminPanel() {
    // Sem sessão o proxy já mandou para /login; aqui resta quem entrou sem o papel ADMIN
    const session = await getSession();
    if (!session?.isAdmin) {
        return (
            <p role="alert" className="text-text">
                A sua conta não tem permissão para gerir o menu. Peça o papel ADMIN a quem administra o sistema.
            </p>
        );
    }

    const categories = await getCategories();
    const hasMeals = categories.some((category) => category.meals.length > 0);

    return (
        <div className={clsx(
            "grid items-start gap-6",
            "lg:grid-cols-[1fr_340px]",
        )}>
            {/* Sem categorias não se podem criar pratos: a categoria passa para primeiro */}
            <div className={clsx(
                "flex gap-6",
                categories.length === 0 ? "flex-col-reverse" : "flex-col",
            )}>
                <AdminSection title="Novo prato" description="Fica visível no menu assim que for criado.">
                    <MealForm categories={categories} />
                </AdminSection>

                {hasMeals && (
                    <AdminSection title="Pratos do menu" description="Altere ou elimine os pratos que já existem.">
                        <MealManager categories={categories} />
                    </AdminSection>
                )}

                <AdminSection title="Nova categoria" description="As categorias organizam o menu, por exemplo Grelhados ou Bebidas.">
                    <CategoryForm />
                </AdminSection>

                {categories.length > 0 && (
                    <AdminSection title="Categorias do menu" description="Altere o nome ou elimine as categorias que já existem.">
                        <CategoryManager categories={categories} />
                    </AdminSection>
                )}
            </div>

            <aside className="lg:sticky lg:top-6">
                <h2 className="font-display text-2xl text-text">No menu</h2>
                {categories.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">Ainda não existem categorias.</p>
                ) : (
                    <ul className="mt-3">
                        {categories.map((category) => (
                            <li
                                key={category.id}
                                className={clsx(
                                    "flex items-baseline justify-between gap-3",
                                    "py-3",
                                    "border-b border-line last:border-b-0",
                                )}>
                                {category.meals.length > 0 ? (
                                    <Link
                                        href={`/#${categoryAnchor(category.id)}`}
                                        className="font-bold text-text hover:text-primary-ink">
                                        {category.description}
                                    </Link>
                                ) : (
                                    <span className="font-bold text-text">{category.description}</span>
                                )}
                                <span className={clsx(
                                    "text-sm tabular-nums",
                                    category.meals.length > 0 ? "text-muted" : "text-primary-ink",
                                )}>
                                    {category.meals.length > 0
                                        ? pluralize(category.meals.length, 'prato', 'pratos')
                                        : 'Sem pratos, não aparece no menu'}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </aside>
        </div>
    );
}
