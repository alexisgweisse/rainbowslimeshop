import { useNavigate } from "@tanstack/react-router";
import { CheckCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useClearCart } from "../hooks/useQueries";

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const clearCart = useClearCart();
  const clearCartMutate = clearCart.mutate;
  const called = useRef(false);

  useEffect(() => {
    if (!called.current) {
      called.current = true;
      clearCartMutate();
    }
  }, [clearCartMutate]);

  return (
    <div className="container py-16">
      <Card className="max-w-md mx-auto text-center">
        <CardContent className="pt-6 space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Payment Successful!</h1>
            <p className="text-muted-foreground">
              Thank you for your purchase! Your slime is on its way.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={() => navigate({ to: "/products" })}
              className="w-full bg-slime-primary hover:bg-slime-primary/90"
            >
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
