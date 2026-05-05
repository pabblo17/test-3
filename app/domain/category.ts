export const CATEGORY_VALUES = [
  "roses",
  "tulips",
  "sunflowers",
  "hydrangeas",
  "mixed",
] as const;

export type Category = (typeof CATEGORY_VALUES)[number];
