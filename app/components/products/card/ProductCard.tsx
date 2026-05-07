import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent, CardFooter } from "~/components/ui/card";
import { ProductCardMenu } from "./ProductCardMenu";
import type { Product } from "~/domain/product";
import { ProductImage } from "./ProductImage";
import { getCategoryLabel, getUnitOfSaleLabel, UNIT_OF_SALE_VALUES } from "~/constants/constants";

interface ProductCardProps {
  product: Product;
  categories: number[];
  units: number[];
  sort: "name" | "price-stem" | "price-bunch" | "price-bouquet";
}

export function ProductCard({ product, categories, units, sort }: ProductCardProps) {
  const availableUnits = Object.keys(product.unit_of_sale);
  
  // Determine default unit based on sort
  const getDefaultUnit = () => {
    // Find unit keys by their labels from constants
    const bunchKey = Object.keys(UNIT_OF_SALE_VALUES).find(
      key => UNIT_OF_SALE_VALUES[key as unknown as keyof typeof UNIT_OF_SALE_VALUES] === "bunch"
    );
    const bouquetKey = Object.keys(UNIT_OF_SALE_VALUES).find(
      key => UNIT_OF_SALE_VALUES[key as unknown as keyof typeof UNIT_OF_SALE_VALUES] === "bouquet"
    );

    if (sort === "price-bunch" && bunchKey && availableUnits.includes(bunchKey)) return bunchKey;
    if (sort === "price-bouquet" && bouquetKey && availableUnits.includes(bouquetKey)) return bouquetKey;
    return availableUnits[0];
  };
  
  const [selectedUnit, setSelectedUnit] = useState(getDefaultUnit());
  const [showDesc, setShowDesc] = useState(false);
  const unitData = product.unit_of_sale[Number(selectedUnit)];

  // Update selected unit when sort changes
  useEffect(() => {
    setSelectedUnit(getDefaultUnit());
  }, [sort]);

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="p-2 flex flex-row items-start justify-between gap-1">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div>
            <h3 className="text-xs font-medium leading-snug line-clamp-2">{product.name}</h3>
          </div>
          <span className="text-[9px] text-muted-foreground capitalize">{getCategoryLabel(product.category)}</span>
        </div>
        <ProductCardMenu productId={product.id} productName={product.name} product={product} categories={categories} units={units} />
      </CardHeader>

      <div>
        <ProductImage key={selectedUnit} images={unitData.images} />
      </div>

      <div className="px-2">
        <button onClick={() => setShowDesc(v => !v)} className="text-[9px] text-muted-foreground underline hover:text-foreground">
          {showDesc ? "Hide description" : "Show description"}
        </button>
        {showDesc && (
          <p className="text-[10px] text-muted-foreground mt-1">
            {product.description}
          </p>
        )}
      </div>

      <CardContent className="p-2">
        <span className="text-sm font-bold">${unitData.price}/{getUnitOfSaleLabel(Number(selectedUnit))}</span>
        <span className="text-[10px] text-muted-foreground ml-2">Stock: {unitData.stock_quantity}</span>
      </CardContent>

      <CardFooter className="p-2 border-0 bg-transparent flex flex-col items-start gap-1">
        <span className="text-[9px] text-muted-foreground">Unit of sale</span>
        <div className="flex gap-1 flex-wrap">
          {availableUnits.map(unit => (
            <button
              key={unit}
              onClick={() => setSelectedUnit(unit)}
              className={`text-[9px] px-1.5 py-0.5 rounded border ${
                unit === selectedUnit
                  ? "bg-foreground text-background border-foreground"
                  : "border-border text-muted-foreground"
              }`}
            >
              {getUnitOfSaleLabel(Number(unit))}
            </button>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
