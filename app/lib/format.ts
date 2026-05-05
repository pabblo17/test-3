import type { UnitOfSale } from "~/domain/unit-of-sale";

export function formatPrice(price: number, unit: UnitOfSale): string {
  return `$${price.toFixed(2)} / ${unit}`;
}
