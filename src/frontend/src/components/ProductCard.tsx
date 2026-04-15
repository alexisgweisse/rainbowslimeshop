import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import { Check, Eye, ShoppingCart } from "lucide-react";
import { useState } from "react";
import type { Product, ProductVariant } from "../backend";
import { useAddToCart } from "../hooks/useQueries";
import { getProductImageUrl } from "../utils/productImages";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart();
  const { identity, login } = useInternetIdentity();
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);

  // Use first variant from the product
  const selectedVariant: ProductVariant =
    product.variants && product.variants.length > 0
      ? product.variants[0]
      : {
          color: "pink" as any,
          size: "small" as any,
          priceInCents: BigInt(0),
          images: [],
          inStock: true,
        };

  const isAuthenticated = !!identity;
  const priceInDollars = Number(selectedVariant.priceInCents) / 100;
  const isOutOfStock = !selectedVariant.inStock;

  // Get image URL - prioritize variant images, fallback to generated assets
  const getImageUrl = (): string => {
    if (selectedVariant.images && selectedVariant.images.length > 0) {
      return selectedVariant.images[0];
    }
    return getProductImageUrl(
      product.id,
      selectedVariant.color,
      selectedVariant.size.toString(),
    );
  };

  const imageUrl = getImageUrl();
  const hasMultipleImages =
    selectedVariant.images && selectedVariant.images.length > 1;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isOutOfStock) {
      return;
    }

    if (!isAuthenticated) {
      await login();
      return;
    }

    try {
      await addToCart.mutateAsync([
        {
          productId: product.id,
          quantity: BigInt(1),
          variant: selectedVariant,
        },
      ]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  const handleViewDetails = () => {
    navigate({ to: `/products/${product.id}` });
  };

  return (
    <Card
      className="overflow-hidden transition-all hover:shadow-lg hover:scale-[1.02] border-2 border-border/50 relative cursor-pointer"
      onClick={handleViewDetails}
    >
      {hasMultipleImages && (
        <Badge
          className="absolute top-4 left-4 z-10 bg-slime-secondary text-white flex items-center gap-1"
          variant="default"
        >
          <Eye className="w-3 h-3" />
          {selectedVariant.images.length} Photos
        </Badge>
      )}
      {isOutOfStock && (
        <Badge
          className="absolute top-4 right-4 z-10 bg-destructive text-white"
          variant="destructive"
        >
          Out of Stock
        </Badge>
      )}
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-bold text-center bg-gradient-to-r from-slime-primary to-slime-secondary bg-clip-text text-transparent">
          {product.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-slime-primary/10 to-slime-secondary/10 flex items-center justify-center">
          <img
            src={imageUrl}
            alt={product.name}
            className={`w-full h-full object-cover transition-opacity duration-300 ${isOutOfStock ? "opacity-50" : ""}`}
            key={imageUrl}
          />
        </div>
        {product.description && (
          <p className="text-sm text-muted-foreground text-center">
            {product.description}
          </p>
        )}

        <div className="text-center">
          <span className="text-3xl font-bold text-slime-primary">
            ${priceInDollars.toFixed(2)}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleAddToCart}
          disabled={addToCart.isPending || isOutOfStock}
          className="w-full bg-slime-primary hover:bg-slime-primary/90 text-white font-semibold disabled:opacity-50"
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : showSuccess ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Added!
            </>
          ) : (
            <>
              <ShoppingCart className="mr-2 h-4 w-4" />
              {addToCart.isPending ? "Adding..." : "Add to Cart"}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
