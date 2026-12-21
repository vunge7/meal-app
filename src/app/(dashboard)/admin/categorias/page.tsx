import { CategoryTable } from "@/src/features/admin/components/CategoryTable";
import { getCategories } from "@/src/features/meals/server/queries";

// Categorias: dentro do <Suspense> do layout, que só as mostra a quem tem o papel ADMIN
export default async function PageAdminCategories() {
    const categories = await getCategories();
    return <CategoryTable categories={categories} />;
}
