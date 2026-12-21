'use client'

import clsx from "clsx";
import { restaurant } from "@/src/config/restaurant";
import { isOpenAt, useMinutesInLuanda } from "../../openingHours";

const { opens, closes } = restaurant.hours;

// No servidor não se sabe a hora do cliente: mostra-se só o horário
export const OpenStatus = ({ className }: { className?: string }) => {
    const minutes = useMinutesInLuanda();

    if (minutes === null) {
        return (
            <p className={clsx("text-sm text-muted", className)}>
                {restaurant.hours.days}, das {opens} às {closes}
            </p>
        );
    }

    const open = isOpenAt(minutes);

    return (
        <p className={clsx("flex items-center gap-2 text-sm", className)}>
            <span
                aria-hidden
                className={clsx(
                    "size-2 rounded-full",
                    open ? "bg-primary shadow-[0_0_0_4px_rgb(242_176_30/0.2)]" : "bg-muted",
                )}
            />
            <span className={open ? "font-bold text-text" : "text-muted"}>
                {open ? `Aberto agora, fecha às ${closes}` : `Fechado, abre às ${opens}`}
            </span>
        </p>
    );
};
