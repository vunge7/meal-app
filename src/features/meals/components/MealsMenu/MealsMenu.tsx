import clsx from "clsx";
import Link from "next/link";

import { getCategories } from "@/src/features/meals/server/queries";
import { Category } from "@/src/types/Category";
import { pluralize } from "@/src/utils/format";
import { categoryAnchor } from "../../anchors";
import { CategoryIndex } from "../CategoryIndex/CategoryIndex";
import { MealItem } from "../MealItem/MealItem";

// Server Component: os dados vêm de getCategories (com cache) e o HTML é gerado no servidor
export async function MealsMenu() {
  return <MenuList categories={await getCategories()} />;
}

export function MenuList({ categories: all }: { categories: Category[] }) {
  // Categorias sem pratos não aparecem no menu (só na gestão)
  const categories = all.filter((category) => category.meals.length > 0);
  const totalMeals = categories.reduce((acc, cat) => acc + cat.meals.length, 0);

  if (totalMeals === 0) {
    return (
      <div className="max-w-md py-16">
        <p className="font-display text-2xl text-text">O menu ainda não tem pratos.</p>
        <p className="mt-2 text-muted">
          Os pratos adicionados no painel de gestão aparecem aqui, organizados por categoria.
        </p>
        <Link
          href="/admin"
          className={clsx(
            "inline-block",
            "mt-6 px-5 py-2.5",
            "rounded-full",
            "bg-primary",
            "text-sm font-bold text-primary-contrast",
          )}>
          Adicionar pratos
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-3 text-muted">
        {pluralize(totalMeals, 'prato', 'pratos')} em {pluralize(categories.length, 'categoria', 'categorias')}
      </p>

      <div className={clsx(
        "grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-16",
        "mt-8",
      )}>
        <CategoryIndex
          categories={categories.map((category) => ({
            id: category.id,
            label: category.description,
            count: category.meals.length,
          }))}
        />

        <div className="flex flex-col gap-14">
          {categories.map((category) => {
            const anchor = categoryAnchor(category.id);
            return (
              <section
                key={category.id}
                id={anchor}
                aria-labelledby={`${anchor}-titulo`}
                className="scroll-mt-36 lg:scroll-mt-24"
              >
                <h2
                  id={`${anchor}-titulo`}
                  className="pb-3 border-b-2 border-primary font-display text-3xl text-text"
                >
                  {category.description}
                </h2>

                <ul className="max-w-3xl">
                  {category.meals.map((meal) => (
                    <MealItem key={meal.id} meal={meal} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
