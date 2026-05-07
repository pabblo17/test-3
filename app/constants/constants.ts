export const CATEGORY_VALUES = {
  0: "roses",
  1: "tulips",
  2: "sunflowers",
  3: "hydrangeas",
  4: "mixed"
} as const;

export type Category = number;

export function getCategoryLabel(key: Category): string {
  return CATEGORY_VALUES[key as keyof typeof CATEGORY_VALUES];
}

export function getCategoryKeys(): Category[] {
  return Object.keys(CATEGORY_VALUES).map(Number);
}

export const UNIT_OF_SALE_VALUES = {
  0: "stem",
  1: "bunch",
  2: "bouquet"
} as const;

export type UnitOfSaleType = number;

export function getUnitOfSaleLabel(key: UnitOfSaleType): string {
  return UNIT_OF_SALE_VALUES[key as keyof typeof UNIT_OF_SALE_VALUES];
}

export function getUnitOfSaleKeys(): UnitOfSaleType[] {
  return Object.keys(UNIT_OF_SALE_VALUES).map(Number);
}
