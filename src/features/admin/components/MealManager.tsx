'use client'

import { Category } from "@/src/types/Category";
import { Meal } from "@/src/types/Meal";
import { deleteMeal } from "@/src/features/meals/server/actions";
import { formatPrice } from "@/src/utils/format";
import { ManagedListResult, ManagedRow, useManagedList } from "./ManagedList";
import { MealForm } from "./MealForm";

export const MealManager = ({ categories }: { categories: Category[] }) => {
    const { result, finish, close, row } = useManagedList();

    const confirmDelete = async (meal: Meal) => {
        const deleted = await deleteMeal(meal.id);
        finish(deleted.status === 'success'
            ? { ...deleted, message: `Prato "${meal.title}" eliminado.` }
            : deleted);
    };

    return (
        <div className="flex flex-col gap-8">
            {categories.filter((category) => category.meals.length > 0).map((category) => (
                <div key={category.id}>
                    <h3 className="font-bold text-primary-ink">{category.description}</h3>
                    <ul>
                        {category.meals.map((meal) => (
                            <ManagedRow
                                key={meal.id}
                                title={meal.title}
                                subtitle={formatPrice(meal.price)}
                                accessibleName={meal.title}
                                {...row(meal.id)}
                                editForm={
                                    <MealForm
                                        categories={categories}
                                        edited={{ meal, categoryId: category.id, onSaved: finish, onCancel: close }}
                                    />
                                }
                                deleteQuestion={`Eliminar "${meal.title}"? O prato deixa de aparecer no menu.`}
                                deleteLabel="Eliminar prato"
                                onDelete={() => confirmDelete(meal)}
                            />
                        ))}
                    </ul>
                </div>
            ))}

            <ManagedListResult result={result} />
        </div>
    );
};
