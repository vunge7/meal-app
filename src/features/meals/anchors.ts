// Âncora de cada categoria no menu (/meals#categoria-<id>); usada no servidor e no cliente
export const ANCHOR_PREFIX = 'categoria-';

export const categoryAnchor = (id: string) => `${ANCHOR_PREFIX}${id}`;
