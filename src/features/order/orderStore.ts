import { useSyncExternalStore } from "react";

// Quantidade de cada prato no pedido, por id. Só ids e quantidades: o nome e o preço
// vêm sempre do menu actual, por isso uma alteração na gestão aparece logo no pedido
export type Quantities = Readonly<Record<string, number>>;

const STORAGE_KEY = 'muse:pedido';
export const MAX_QUANTITY = 99;
const EMPTY: Quantities = {};

let quantities: Quantities | null = null;
const listeners = new Set<() => void>();

// localStorage pode falhar (janela privada, dados bloqueados): sem ele o pedido vive só na página
const read = (): Quantities => {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
        if (!parsed || typeof parsed !== 'object') return EMPTY;
        return Object.fromEntries(
            Object.entries(parsed).filter(
                ([, quantity]) => Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY,
            ),
        );
    } catch {
        return EMPTY;
    }
};

const write = (next: Quantities) => {
    quantities = next;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // Sem localStorage o pedido continua a funcionar até sair da página
    }
    listeners.forEach((listener) => listener());
};

const getSnapshot = () => (quantities ??= read());

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    // Outro separador mudou o pedido: volta a ler na próxima renderização
    const onStorage = (event: StorageEvent) => {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        quantities = null;
        listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
    };
};

// No servidor o pedido está sempre vazio; o do cliente aparece depois da hidratação
export const useOrder = () => useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

export const setQuantity = (mealId: string, quantity: number) => {
    const next = { ...getSnapshot() };
    if (quantity > 0) next[mealId] = Math.min(quantity, MAX_QUANTITY);
    else delete next[mealId];
    write(next);
};

export const clearOrder = () => write(EMPTY);
