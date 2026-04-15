import { useNavigate } from "@tanstack/react-router";
import { XCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

export default function PaymentFailurePage() {
  const navigate = useNavigate();

  return (
    <div className="container py-16">
      <Card className="max-w-md mx-auto text-center">
        <CardContent className="pt-6 space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
            <XCircle className="h-12 w-12 text-red-600 dark:text-red-400" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Payment Failed</h1>
            <p className="text-muted-foreground">
              Your payment was not completed. Please try again or contact
              support if the problem persists.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={() => navigate({ to: "/cart" })}
              className="w-full bg-slime-primary hover:bg-slime-primary/90"
            >
              Return to Cart
            </Button>
            <Button
              onClick={() => navigate({ to: "/products" })}
              variant="outline"
              className="w-full"
            >
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
