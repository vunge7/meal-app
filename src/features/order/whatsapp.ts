import { restaurant } from "@/src/config/restaurant";
import { Meal } from "@/src/types/Meal";
import { formatPrice } from "@/src/utils/format";
import { Quantities } from "./orderStore";

// Só o que o pedido precisa de cada prato (é o que passa do servidor para o browser)
export type OrderMeal = Pick<Meal, 'id' | 'title' | 'price'>;

export type OrderLine = {
    meal: OrderMeal;
    quantity: number;
    total: number;
};

// Linhas pela ordem do menu; pratos que já não estão no menu ficam de fora
export const orderLines = (meals: OrderMeal[], quantities: Quantities) => {
    const lines: OrderLine[] = meals
        .filter((meal) => quantities[meal.id] > 0)
        .map((meal) => {
            const quantity = quantities[meal.id];
            const price = Number(meal.price);
            return { meal, quantity, total: Number.isFinite(price) ? price * quantity : 0 };
        });

    return {
        lines,
        count: lines.reduce((sum, line) => sum + line.quantity, 0),
        grandTotal: lines.reduce((sum, line) => sum + line.total, 0),
    };
};

// O *texto* fica a negrito no WhatsApp
export const orderMessage = (lines: OrderLine[], grandTotal: number) =>
    [
        'Olá! Gostaria de fazer este pedido:',
        '',
        ...lines.map(({ meal, quantity, total }) => `${quantity} × ${meal.title} — ${formatPrice(total)}`),
        '',
        `*Total geral: ${formatPrice(grandTotal)}*`,
    ].join('\n');

export const orderWhatsappUrl = (message: string) =>
    `${restaurant.whatsappHref}?text=${encodeURIComponent(message)}`;
