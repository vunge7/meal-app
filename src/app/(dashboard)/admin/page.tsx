import { MealTable } from "@/src/features/admin/components/MealTable";
import { getCategories } from "@/src/features/meals/server/queries";

// Pratos: dentro do <Suspense> do layout, que só os mostra a quem tem o papel ADMIN
export default async function PageAdminMeals() {
    const categories = await getCategories();
    return <MealTable categories={categories} />;
}
