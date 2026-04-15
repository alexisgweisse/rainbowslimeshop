import { useState } from "react";
import { useSetStripeConfiguration } from "../hooks/useQueries";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function PaymentSetup() {
  const [secretKey, setSecretKey] = useState("");
  const [countries, setCountries] = useState("US,CA,GB");
  const setConfig = useSetStripeConfiguration();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const allowedCountries = countries
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    try {
      await setConfig.mutateAsync({
        secretKey,
        allowedCountries,
      });
    } catch (error) {
      console.error("Failed to configure Stripe:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stripe Payment Configuration</CardTitle>
        <CardDescription>
          Configure your Stripe account to accept payments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="secretKey">Stripe Secret Key</Label>
            <Input
              id="secretKey"
              type="password"
              placeholder="sk_test_..."
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="countries">
              Allowed Countries (comma-separated)
            </Label>
            <Input
              id="countries"
              placeholder="US,CA,GB"
              value={countries}
              onChange={(e) => setCountries(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Enter country codes separated by commas (e.g., US, CA, GB)
            </p>
          </div>

          {setConfig.isError && (
            <Alert variant="destructive">
              <AlertDescription>
                Failed to configure Stripe. Please check your credentials.
              </AlertDescription>
            </Alert>
          )}

          {setConfig.isSuccess && (
            <Alert>
              <AlertDescription>
                Stripe configuration saved successfully!
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={setConfig.isPending}
            className="w-full bg-slime-primary hover:bg-slime-primary/90"
          >
            {setConfig.isPending ? "Saving..." : "Save Configuration"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
