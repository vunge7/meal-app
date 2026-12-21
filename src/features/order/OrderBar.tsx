'use client'

import clsx from "clsx";
import { useMemo, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { MdChevronRight } from "react-icons/md";

import { BottomSheet } from "@/src/components/shared/BottomSheet";
import { restaurant } from "@/src/config/restaurant";
import { isOpenAt, useMinutesInLuanda } from "@/src/features/meals/openingHours";
import { formatPrice, pluralize } from "@/src/utils/format";
import { QuantityStepper } from "./AddToOrder";
import { clearOrder, useOrder } from "./orderStore";
import { OrderMeal, orderLines, orderMessage, orderWhatsappUrl } from "./whatsapp";

// Barra fixa no fundo do ecrã (só com pratos no pedido) que abre o pedido num BottomSheet.
// data-order-bar: o globals.css dá espaço ao fundo da página para a barra não tapar o rodapé
export const OrderBar = ({ meals }: { meals: OrderMeal[] }) => {
    const quantities = useOrder();
    const minutes = useMinutesInLuanda();
    const sheetRef = useRef<HTMLDialogElement>(null);
    const { lines, count, grandTotal } = useMemo(() => orderLines(meals, quantities), [meals, quantities]);

    // Fechado: avisa, mas deixa enviar (o restaurante responde quando abrir)
    const closed = minutes !== null && !isOpenAt(minutes);

    return (
        <>
            {count > 0 && (
                <div
                    data-order-bar
                    className={clsx(
                        "fixed inset-x-0 bottom-0 z-40",
                        "px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
                        "border-t border-line",
                        "bg-background/95",
                        "backdrop-blur-md",
                        "transition-[translate] duration-200 ease-out starting:translate-y-full motion-reduce:transition-none",
                    )}>
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => sheetRef.current?.showModal()}
                        className={clsx(
                            "mx-auto flex items-center gap-3",
                            "min-h-14 w-full max-w-xl px-5",
                            "rounded-full",
                            "bg-primary text-primary-contrast",
                            "font-bold",
                            "transition-[filter] hover:brightness-110",
                        )}>
                        <span className="grid min-w-7 place-items-center rounded-full bg-primary-contrast px-1.5 py-0.5 text-sm tabular-nums text-primary">
                            {count}
                        </span>
                        <span className="flex-1 text-left">
                            Ver pedido
                            <span className="sr-only">, {pluralize(count, 'item', 'itens')}</span>
                        </span>
                        <span className="font-extrabold tabular-nums">{formatPrice(grandTotal)}</span>
                        <MdChevronRight aria-hidden size={22} className="-mr-2" />
                    </button>
                </div>
            )}

            <BottomSheet ref={sheetRef} label="O seu pedido">
                <div className="px-5 pb-8">
                    <h2 className="font-display text-2xl leading-tight text-text">O seu pedido</h2>

                    {lines.length === 0 ? (
                        <p className="mt-3 text-muted">Ainda não escolheu nenhum prato.</p>
                    ) : (
                        <>
                            <ul className="mt-3 divide-y divide-line/70">
                                {lines.map(({ meal, quantity, total }) => (
                                    <li key={meal.id} className="py-3">
                                        <div className="flex items-baseline justify-between gap-3">
                                            <p className="min-w-0 font-bold text-text">{meal.title}</p>
                                            <p className="whitespace-nowrap font-extrabold tabular-nums text-text">
                                                {formatPrice(total)}
                                            </p>
                                        </div>
                                        <div className="mt-1 flex items-center justify-between gap-3">
                                            <p className="text-sm tabular-nums text-muted">{formatPrice(meal.price)} cada</p>
                                            <QuantityStepper mealId={meal.id} title={meal.title} quantity={quantity} />
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <div className="flex items-baseline justify-between gap-4 pt-4 border-t-2 border-primary">
                                <p className="font-display text-xl text-text">Total geral</p>
                                <p className="whitespace-nowrap text-3xl font-extrabold leading-none tabular-nums text-primary-ink">
                                    {formatPrice(grandTotal)}
                                </p>
                            </div>

                            {closed && (
                                <p className="mt-5 rounded-xl bg-background px-4 py-3 text-sm leading-normal text-muted">
                                    Estamos fechados, abrimos às {restaurant.hours.opens}. Pode enviar o pedido
                                    na mesma: respondemos quando abrirmos.
                                </p>
                            )}

                            <a
                                href={orderWhatsappUrl(orderMessage(lines, grandTotal))}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={clsx(
                                    "mt-6 flex items-center justify-center gap-2",
                                    "min-h-12 w-full px-5",
                                    "rounded-full",
                                    "bg-primary text-primary-contrast",
                                    "font-bold",
                                    "transition-[filter] hover:brightness-110",
                                )}>
                                <FaWhatsapp aria-hidden size={20} />
                                Enviar pedido pelo WhatsApp
                            </a>
                            <button
                                type="button"
                                onClick={() => {
                                    if (confirm('Esvaziar o pedido?')) clearOrder();
                                }}
                                className={clsx(
                                    "mt-2 w-full min-h-11",
                                    "rounded-full",
                                    "text-sm font-bold text-muted",
                                    "transition-colors hover:text-danger",
                                )}>
                                Esvaziar pedido
                            </button>
                        </>
                    )}
                </div>
            </BottomSheet>
        </>
    );
};
