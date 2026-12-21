'use client'

import clsx from "clsx";
import { MdAdd, MdRemove } from "react-icons/md";

import { MAX_QUANTITY, setQuantity, useOrder } from "./orderStore";

type StepperProps = {
    mealId: string;
    title: string;
    quantity: number;
    className?: string;
};

const stepButton = clsx(
    "grid place-items-center",
    "size-11",
    "rounded-full",
    "text-primary-ink",
    "transition-colors hover:bg-primary/15 disabled:opacity-40 disabled:hover:bg-transparent",
);

// − n +: com 1 unidade, o "−" tira o prato do pedido
export const QuantityStepper = ({ mealId, title, quantity, className }: StepperProps) => {
    return (
        <div className={clsx(
            "inline-flex items-center",
            "rounded-full",
            "bg-surface ring-1 ring-inset ring-primary-ink/40",
            className,
        )}>
            <button
                type="button"
                onClick={() => setQuantity(mealId, quantity - 1)}
                aria-label={quantity === 1 ? `Tirar ${title} do pedido` : `Menos um ${title}`}
                className={stepButton}>
                <MdRemove aria-hidden size={20} />
            </button>
            <span aria-live="polite" className="min-w-6 text-center font-extrabold tabular-nums text-text">
                {quantity}
                <span className="sr-only"> no pedido</span>
            </span>
            <button
                type="button"
                onClick={() => setQuantity(mealId, quantity + 1)}
                disabled={quantity >= MAX_QUANTITY}
                aria-label={`Mais um ${title}`}
                className={stepButton}>
                <MdAdd aria-hidden size={20} />
            </button>
        </div>
    );
};

type AddToOrderProps = {
    mealId: string;
    title: string;
    // full: botão largo dentro da ficha do prato; sem ele, botão redondo na linha do menu
    full?: boolean;
    className?: string;
};

// relative z-10: fica por cima do botão invisível do MealSheet, que cobre a linha toda
export const AddToOrder = ({ mealId, title, full, className }: AddToOrderProps) => {
    const quantity = useOrder()[mealId] ?? 0;

    if (quantity > 0) {
        return (
            <div className={clsx(
                "relative z-10",
                full && "flex items-center justify-between gap-4",
                className,
            )}>
                {full && <p className="text-sm font-bold text-muted">No seu pedido</p>}
                <QuantityStepper mealId={mealId} title={title} quantity={quantity} />
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={() => setQuantity(mealId, 1)}
            className={clsx(
                "relative z-10",
                "inline-flex shrink-0 items-center justify-center gap-1.5",
                full ? "min-h-12 w-full px-5" : "size-11",
                "rounded-full",
                "bg-primary text-primary-contrast",
                "font-bold",
                "transition-[filter,scale] hover:brightness-110 active:scale-95 motion-reduce:active:scale-100",
                className,
            )}>
            <MdAdd aria-hidden size={full ? 20 : 24} />
            {full ? 'Adicionar ao pedido' : <span className="sr-only">Adicionar {title} ao pedido</span>}
        </button>
    );
};
