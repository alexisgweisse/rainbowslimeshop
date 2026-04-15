import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import type { ProductVariant } from "../backend";
import { CartItem } from "../components/CartItem";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useAddToCart, useGetCart, useGetProducts } from "../hooks/useQueries";

export default function CartPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: cart, isLoading } = useGetCart();
  const { data: products } = useGetProducts();
  const addToCart = useAddToCart();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-16">
        <Alert>
          <AlertDescription>
            Please log in to view your shopping cart.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const cartItems = cart?.items || [];
  const isEmpty = cartItems.length === 0;

  const total = cartItems.reduce((sum, item) => {
    const priceInDollars = Number(item.variant.priceInCents) / 100;
    return sum + priceInDollars * Number(item.quantity);
  }, 0);

  const handleUpdateQuantity = async (
    productId: string,
    variant: ProductVariant,
    quantity: number,
  ) => {
    const updatedItems = cartItems.map((item) =>
      item.productId === productId &&
      item.variant.color === variant.color &&
      item.variant.size === variant.size
        ? { ...item, quantity: BigInt(quantity) }
        : item,
    );
    await addToCart.mutateAsync(updatedItems);
  };

  const handleRemove = async (productId: string, variant: ProductVariant) => {
    const updatedItems = cartItems.filter(
      (item) =>
        !(
          item.productId === productId &&
          item.variant.color === variant.color &&
          item.variant.size === variant.size
        ),
    );
    await addToCart.mutateAsync(updatedItems);
  };

  if (isLoading) {
    return (
      <div className="container py-16">
        <p className="text-center text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="container py-16">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6 space-y-4">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground" />
            <h2 className="text-2xl font-bold">Your cart is empty</h2>
            <p className="text-muted-foreground">
              Add some amazing slime to your cart to get started!
            </p>
            <Button
              onClick={() => navigate({ to: "/products" })}
              className="bg-slime-primary hover:bg-slime-primary/90"
            >
              Browse Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="space-y-4 mb-8">
        {cartItems.map((item, index) => {
          const product = products?.find((p) => p.id === item.productId);
          return (
            <CartItem
              key={`${item.productId}-${item.variant.color}-${item.variant.size}-${index}`}
              item={item}
              product={product || null}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemove}
            />
          );
        })}
      </div>

      <Card className="border-2 border-slime-primary/20">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between text-lg">
            <span>Subtotal:</span>
            <span className="font-semibold">${total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-2xl font-bold">
            <span>Total:</span>
            <span className="text-slime-primary">${total.toFixed(2)}</span>
          </div>
          <Button
            onClick={() => navigate({ to: "/checkout" })}
            className="w-full bg-slime-primary hover:bg-slime-primary/90 text-lg py-6"
          >
            Proceed to Checkout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
