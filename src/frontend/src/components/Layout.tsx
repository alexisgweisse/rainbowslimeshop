import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { BookOpen, ShoppingCart, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useGetCart } from "../hooks/useQueries";
import { ProfileSetupModal } from "./ProfileSetupModal";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export function Layout() {
  const navigate = useNavigate();
  const { login, clear, identity, isInitializing } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: cart } = useGetCart();

  const isAuthenticated = !!identity;
  const cartItemCount =
    cart?.items.reduce((sum, item) => sum + Number(item.quantity), 0) || 0;

  // Diagnostic logging for authentication state changes
  useEffect(() => {
    console.log("[Layout] Authentication state changed");
    console.log("[Layout] isInitializing:", isInitializing);
    console.log("[Layout] isAuthenticated:", isAuthenticated);
    console.log("[Layout] principalId:", identity?.getPrincipal().toString());
    console.log("[Layout] Timestamp:", new Date().toISOString());
  }, [isInitializing, isAuthenticated, identity]);

  const handleAuth = async () => {
    console.log("[Layout] handleAuth called");
    console.log(
      "[Layout] Current auth state:",
      isAuthenticated ? "authenticated" : "not authenticated",
    );

    if (isAuthenticated) {
      console.log("[Layout] Logging out...");
      await clear();
      queryClient.clear();
      console.log("[Layout] Logout complete");
    } else {
      try {
        console.log("[Layout] Logging in...");
        await login();
        console.log("[Layout] Login complete");
      } catch (error: any) {
        console.error("[Layout] Login error:", error);
        console.error("[Layout] Error details:", {
          message: error.message,
          stack: error.stack,
        });

        if (error.message === "User is already authenticated") {
          console.log(
            "[Layout] User already authenticated, clearing and retrying...",
          );
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      <ProfileSetupModal />

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-slime-primary via-slime-secondary to-slime-accent bg-clip-text text-transparent hover:opacity-80 transition-opacity"
          >
            <Sparkles className="h-7 w-7 text-slime-primary" />
            rainbowslimeshop.com
          </button>

          <nav className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate({ to: "/tutorials" })}
              className="flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Learn</span>
            </Button>

            {isAuthenticated && (
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => navigate({ to: "/cart" })}
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-slime-accent"
                  >
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            )}

            <Button
              onClick={handleAuth}
              variant={isAuthenticated ? "outline" : "default"}
              className={
                isAuthenticated
                  ? ""
                  : "bg-slime-primary hover:bg-slime-primary/90"
              }
            >
              {isAuthenticated ? "Logout" : "Login"}
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/40 bg-card/50 backdrop-blur">
        <div className="container py-8">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} rainbowslimeshop.com. All rights
              reserved.
            </p>
            <p className="text-sm text-muted-foreground">
              Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slime-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
