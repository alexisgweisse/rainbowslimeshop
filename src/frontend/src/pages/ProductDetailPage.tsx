import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import type { ProductVariant } from "../backend";
import { Button } from "../components/ui/button";
import { useGetProduct } from "../hooks/useQueries";
import { useAddToCart } from "../hooks/useQueries";
import { getProductImageUrl } from "../utils/productImages";

export default function ProductDetailPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useGetProduct(productId);
  const addToCart = useAddToCart();
  const { identity, login } = useInternetIdentity();
  const [showSuccess, setShowSuccess] = useState(false);

  const isAuthenticated = !!identity;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slime-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">Failed to load product</p>
          <Button onClick={() => navigate({ to: "/" })}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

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

  const priceInDollars = Number(selectedVariant.priceInCents) / 100;
  const isOutOfStock = !selectedVariant.inStock;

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
  const allImages =
    selectedVariant.images && selectedVariant.images.length > 0
      ? selectedVariant.images
      : [imageUrl];

  const handleAddToCart = async () => {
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

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: "/" })}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-slime-primary/10 to-slime-secondary/10 flex items-center justify-center">
            <img
              src={allImages[0]}
              alt={product.name}
              className={`w-full h-full object-cover ${isOutOfStock ? "opacity-50" : ""}`}
            />
          </div>
          {allImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {allImages.slice(1).map((img, idx) => (
                <div
                  key={img}
                  className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-slime-primary/10 to-slime-secondary/10 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-slime-primary to-slime-secondary bg-clip-text text-transparent">
              {product.name}
            </h1>
            {product.description && (
              <p className="text-muted-foreground text-lg">
                {product.description}
              </p>
            )}
          </div>

          <div className="text-4xl font-bold text-slime-primary">
            ${priceInDollars.toFixed(2)}
          </div>

          <Button
            onClick={handleAddToCart}
            disabled={addToCart.isPending || isOutOfStock}
            className="w-full bg-slime-primary hover:bg-slime-primary/90 text-white font-semibold text-lg py-6 disabled:opacity-50"
            size="lg"
          >
            {isOutOfStock ? (
              "Out of Stock"
            ) : showSuccess ? (
              <>
                <Check className="mr-2 h-5 w-5" />
                Added to Cart!
              </>
            ) : (
              <>
                <ShoppingCart className="mr-2 h-5 w-5" />
                {addToCart.isPending ? "Adding..." : "Add to Cart"}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
