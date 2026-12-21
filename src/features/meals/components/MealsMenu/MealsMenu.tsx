import clsx from "clsx";

import { getCategories } from "@/src/features/meals/server/queries";
import { OrderBar } from "@/src/features/order/OrderBar";
import { Category } from "@/src/types/Category";
import { categoryAnchor } from "../../anchors";
import { CategoryIndex } from "../CategoryIndex/CategoryIndex";
import { MealItem } from "../MealItem/MealItem";
import { MenuSearchField, MenuSearchProvider, SearchableSection, SearchEmpty } from "../MenuSearch/MenuSearch";

// Server Component: os dados vêm de getCategories (com cache) e o HTML é gerado no servidor
export async function MealsMenu() {
  return <MenuList categories={await getCategories()} />;
}

export function MenuList({ categories: all }: { categories: Category[] }) {
  // Categorias sem pratos não aparecem no menu (só na gestão)
  const categories = all.filter((category) => category.meals.length > 0);

  // Quem vê o menu é o cliente à mesa: sem ligações para a gestão
  if (categories.length === 0) {
    return (
      <div className="max-w-md py-16">
        <p className="font-display text-2xl text-text">O menu ainda não tem pratos.</p>
        <p className="mt-2 text-muted">Peça a carta ao empregado.</p>
      </div>
    );
  }

  const titles = (category: Category) => category.meals.map((meal) => meal.title);

  return (
    <MenuSearchProvider>
      <MenuSearchField />

      <CategoryIndex
        categories={categories.map((category) => ({
          id: category.id,
          label: category.description,
          titles: titles(category),
        }))}
      />

      <SearchEmpty titles={categories.flatMap(titles)} />

      <div className="mt-8 flex flex-col gap-12">
        {categories.map((category) => {
          const anchor = categoryAnchor(category.id);
          return (
            <SearchableSection
              key={category.id}
              titles={titles(category)}
              id={anchor}
              aria-labelledby={`${anchor}-titulo`}
              className="scroll-mt-20"
            >
              <h2
                id={`${anchor}-titulo`}
                className="pb-3 border-b-2 border-primary font-display text-3xl text-text"
              >
                {category.description}
              </h2>

              <ul className={clsx(
                "grid md:grid-cols-2",
                "md:gap-x-12",
              )}>
                {category.meals.map((meal) => (
                  <MealItem key={meal.id} meal={meal} />
                ))}
              </ul>
            </SearchableSection>
          );
        })}
      </div>

      {/* Para o pedido só passa o nome e o preço de cada prato */}
      <OrderBar
        meals={categories.flatMap((category) =>
          category.meals.map(({ id, title, price }) => ({ id, title, price })),
        )}
      />
    </MenuSearchProvider>
  );
}
