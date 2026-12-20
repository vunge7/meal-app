'use client'

import clsx from "clsx";
import { useSyncExternalStore } from "react";
import { restaurant } from "@/src/config/restaurant";

const { opens, closes } = restaurant.hours;

const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

// Hora actual em Luanda, em minutos desde a meia-noite
const nowInLuanda = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: restaurant.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return get('hour') * 60 + get('minute');
};

const subscribe = (onChange: () => void) => {
    const timer = setInterval(onChange, 60 * 1000);
    return () => clearInterval(timer);
};

// No servidor não se sabe a hora do cliente: mostra-se só o horário
export const OpenStatus = ({ className }: { className?: string }) => {
    const minutes = useSyncExternalStore(subscribe, nowInLuanda, () => null);

    if (minutes === null) {
        return (
            <p className={clsx("text-sm text-muted", className)}>
                {restaurant.hours.days}, das {opens} às {closes}
            </p>
        );
    }

    const open = minutes >= toMinutes(opens) && minutes < toMinutes(closes);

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
