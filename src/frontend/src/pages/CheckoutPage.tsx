import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import type { ShoppingItem } from "../backend";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { useCreateCheckoutSession, useGetCart } from "../hooks/useQueries";

const colorNames: Record<string, string> = {
  pink: "Pink",
  purple: "Purple",
  blue: "Blue",
  red: "Red",
};

const sizeNames: Record<string, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: cart } = useGetCart();
  const createCheckoutSession = useCreateCheckoutSession();

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: "/cart" });
      return;
    }

    const cartItems = cart?.items || [];
    if (cartItems.length === 0) {
      navigate({ to: "/cart" });
      return;
    }

    const initiateCheckout = async () => {
      try {
        const shoppingItems: ShoppingItem[] = cartItems.map((item) => {
          const colorName =
            colorNames[item.variant.color.toString()] ||
            item.variant.color.toString();
          const sizeName =
            sizeNames[item.variant.size.toString()] ||
            item.variant.size.toString();

          return {
            productName: `${sizeName} Slime`,
            productDescription: colorName ? `Color: ${colorName}` : "",
            priceInCents: item.variant.priceInCents,
            quantity: item.quantity,
            currency: "USD",
          };
        });

        const baseUrl = `${window.location.protocol}//${window.location.host}`;
        const session = await createCheckoutSession.mutateAsync({
          items: shoppingItems,
          successUrl: `${baseUrl}/payment-success`,
          cancelUrl: `${baseUrl}/payment-failure`,
        });

        if (!session?.url) {
          throw new Error("Stripe session missing url");
        }

        window.location.href = session.url;
      } catch (error) {
        console.error("Checkout error:", error);
      }
    };

    initiateCheckout();
  }, [isAuthenticated, cart, navigate, createCheckoutSession]);

  return (
    <div className="container py-16 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Processing Checkout</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {createCheckoutSession.isPending && (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="h-12 w-12 animate-spin text-slime-primary" />
              <p className="text-muted-foreground">
                Redirecting to secure payment...
              </p>
            </div>
          )}

          {createCheckoutSession.isError && (
            <Alert variant="destructive">
              <AlertDescription>
                Failed to create checkout session. Please try again.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
