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

// No servidor não se sabe a hora do cliente: devolve null
export const useMinutesInLuanda = () => useSyncExternalStore(subscribe, nowInLuanda, () => null);

export const isOpenAt = (minutes: number) => minutes >= toMinutes(opens) && minutes < toMinutes(closes);
