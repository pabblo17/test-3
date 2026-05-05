export const UNIT_OF_SALE_VALUES = ["stem", "bunch", "bouquet"] as const;

export type UnitOfSale = (typeof UNIT_OF_SALE_VALUES)[number];
