import { Card, CardContent, CardHeader } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { formatPrice } from "~/lib/format";
import type { Product } from "~/domain/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];

  return (
    <Card>
      <div>
        {primaryImage ? (
          <img src={primaryImage.url} alt={primaryImage.alt_text} />
        ) : (
          <span>No image</span>
        )}
      </div>
      <CardHeader>
        <h3>{product.name}</h3>
        <Badge>{product.category}</Badge>
      </CardHeader>
      <CardContent>
        <p>{formatPrice(product.price, product.unit_of_sale)}</p>
        <p>Stock: {product.stock_quantity}</p>
      </CardContent>
    </Card>
  );
}
