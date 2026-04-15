import { Lock, Package, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { PaymentSetup } from "../components/PaymentSetup";
import { ProductManagement } from "../components/ProductManagement";
import { TutorialManagement } from "../components/TutorialManagement";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";

const ADMIN_PASSCODE = "026252";
const STORAGE_KEY = "slimehere_admin_auth";

function isPasscodeValid(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === "true";
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(isPasscodeValid);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const productManagementRef = useRef<{
    triggerCreateProduct: () => void;
    triggerAddVariant: () => void;
  }>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      sessionStorage.setItem(STORAGE_KEY, "true");
      setAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPasscode("");
    }
  };

  const handleCreateProduct = () => {
    productManagementRef.current?.triggerCreateProduct();
  };

  const handleAddVariant = () => {
    productManagementRef.current?.triggerAddVariant();
  };

  if (!authenticated) {
    return (
      <div className="container py-16 max-w-sm mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Admin Access
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  data-ocid="admin.passcode.input"
                  type="password"
                  placeholder="Enter passcode"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setError(false);
                  }}
                  autoFocus
                />
                {error && (
                  <p
                    data-ocid="admin.passcode.error_state"
                    className="text-sm text-destructive"
                  >
                    Incorrect passcode. Please try again.
                  </p>
                )}
              </div>
              <Button
                data-ocid="admin.passcode.submit_button"
                type="submit"
                className="w-full"
                disabled={!passcode}
              >
                Enter Admin Portal
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
        <p className="text-muted-foreground">
          Manage your store settings and configuration
        </p>
      </div>

      {/* Action Buttons - Top */}
      <div className="flex gap-3 flex-wrap">
        <Button
          data-ocid="admin.create_product.primary_button"
          onClick={handleCreateProduct}
          className="flex items-center gap-2"
        >
          <Package className="h-4 w-4" />
          Create Product
        </Button>
        <Button
          data-ocid="admin.add_variant.secondary_button"
          onClick={handleAddVariant}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Variant
        </Button>
      </div>

      <PaymentSetup />

      <ProductManagement ref={productManagementRef} />

      <TutorialManagement />

      {/* Action Buttons - Bottom */}
      <div className="flex gap-3 flex-wrap">
        <Button
          data-ocid="admin.create_product_bottom.primary_button"
          onClick={handleCreateProduct}
          className="flex items-center gap-2"
        >
          <Package className="h-4 w-4" />
          Create Product
        </Button>
        <Button
          data-ocid="admin.add_variant_bottom.secondary_button"
          onClick={handleAddVariant}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Variant
        </Button>
      </div>
    </div>
  );
}
