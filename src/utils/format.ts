const kwanza = new Intl.NumberFormat('pt-AO', { maximumFractionDigits: 2 });

// 4500 → "4 500 Kz"
export const formatPrice = (price: number | string) => {
    const value = Number(price);
    return Number.isFinite(value) ? `${kwanza.format(value)} Kz` : String(price);
};

export const pluralize = (count: number, one: string, many: string) =>
    `${count} ${count === 1 ? one : many}`;
