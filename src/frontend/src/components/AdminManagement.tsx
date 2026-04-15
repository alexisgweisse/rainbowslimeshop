import { Principal } from "@dfinity/principal";
import { RefreshCw, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useAddAdmin, useGetAdmins, useRemoveAdmin } from "../hooks/useQueries";
import { Alert, AlertDescription } from "./ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Skeleton } from "./ui/skeleton";

export function AdminManagement() {
  const [principalInput, setPrincipalInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    data: admins = [],
    isLoading,
    isError,
    error: queryError,
    refetch,
  } = useGetAdmins();
  const addAdmin = useAddAdmin();
  const removeAdmin = useRemoveAdmin();

  const handleAddAdmin = async () => {
    setError(null);
    setSuccess(null);

    const trimmed = principalInput.trim();
    if (!trimmed) {
      setError("Please enter a principal ID");
      return;
    }

    let principal: Principal;
    try {
      principal = Principal.fromText(trimmed);
    } catch {
      setError("Invalid principal ID format. Please check and try again.");
      return;
    }

    try {
      await addAdmin.mutateAsync(principal);
      setSuccess(`Admin ${trimmed} added successfully`);
      setPrincipalInput("");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add admin";
      setError(message);
    }
  };

  const handleRemoveAdmin = async (principal: Principal) => {
    setError(null);
    setSuccess(null);

    if (admins.length <= 1) {
      setError(
        "Cannot remove the last admin. Add another admin before removing this one.",
      );
      return;
    }

    try {
      await removeAdmin.mutateAsync(principal);
      setSuccess("Admin removed successfully");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to remove admin";
      setError(message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Admin Management
            </CardTitle>
            <CardDescription className="mt-1">
              Add or remove admin users who can access this panel
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refetch()}
            disabled={isLoading}
            title="Refresh admin list"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <AlertDescription className="text-green-600">
              {success}
            </AlertDescription>
          </Alert>
        )}

        {/* Add New Admin */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Add New Admin</h3>
          <div className="flex gap-2">
            <Input
              placeholder="Enter principal ID (e.g. aaaaa-aa)"
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddAdmin();
                }
              }}
              disabled={addAdmin.isPending}
            />
            <Button
              onClick={handleAddAdmin}
              disabled={addAdmin.isPending || !principalInput.trim()}
            >
              {addAdmin.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Admin
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Current Admins List */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium">
            Current Admins {!isLoading && !isError && `(${admins.length})`}
          </h3>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : isError ? (
            <Alert variant="destructive">
              <AlertDescription>
                {queryError instanceof Error
                  ? queryError.message
                  : "Failed to load admin list. Please refresh."}
              </AlertDescription>
            </Alert>
          ) : admins.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">
              No admins found. This may indicate a configuration issue.
            </p>
          ) : (
            <div className="space-y-2">
              {admins.map((admin) => {
                const adminStr = admin.toString();
                const isLastAdmin = admins.length <= 1;
                return (
                  <div
                    key={adminStr}
                    className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
                  >
                    <code className="text-xs break-all flex-1 mr-4 font-mono">
                      {adminStr}
                    </code>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={removeAdmin.isPending || isLastAdmin}
                          title={
                            isLastAdmin
                              ? "Cannot remove the last admin"
                              : "Remove admin"
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove Admin</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove this admin? They
                            will no longer be able to access the admin panel.
                            <span className="block mt-2 font-mono text-xs break-all">
                              {adminStr}
                            </span>
                            {isLastAdmin && (
                              <span className="block mt-2 text-destructive font-medium">
                                Warning: Cannot remove the last admin.
                              </span>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveAdmin(admin)}
                            disabled={isLastAdmin || removeAdmin.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {removeAdmin.isPending ? "Removing..." : "Remove"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
