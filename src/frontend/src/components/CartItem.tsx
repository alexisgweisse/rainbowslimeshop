import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem as CartItemType, Product } from "../backend";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface CartItemProps {
  item: CartItemType;
  product: Product | null;
  onUpdateQuantity: (productId: string, variant: any, quantity: number) => void;
  onRemove: (productId: string, variant: any) => void;
}

export function CartItem({
  item,
  product,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  if (!product) return null;

  const quantity = Number(item.quantity);
  const priceInDollars = Number(item.variant.priceInCents) / 100;
  const subtotal = priceInDollars * quantity;

  return (
    <Card className="border-2 border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{product.name}</h3>
            <p className="text-sm text-muted-foreground">
              ${priceInDollars.toFixed(2)} each
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                onUpdateQuantity(
                  item.productId,
                  item.variant,
                  Math.max(1, quantity - 1),
                )
              }
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-12 text-center font-semibold">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                onUpdateQuantity(item.productId, item.variant, quantity + 1)
              }
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-24 text-right">
            <p className="font-bold text-lg text-slime-primary">
              ${subtotal.toFixed(2)}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(item.productId, item.variant)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
