import { ProductCard } from "../components/ProductCard";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Skeleton } from "../components/ui/skeleton";
import { useGetProducts } from "../hooks/useQueries";

export default function ProductsPage() {
  const { data: products, isLoading, isError, error } = useGetProducts();

  console.log("ProductsPage render:", {
    products,
    isLoading,
    isError,
    productsLength: products?.length,
  });

  return (
    <div className="container py-8 space-y-8">
      <div className="relative rounded-2xl overflow-hidden shadow-2xl">
        <img
          src="https://image.pollinations.ai/prompt/colorful%20slime%20collection%20muted%20pastel%20soft%20tones%20desaturated%20aesthetic%20flat%20lay%20close%20up%20no%20text%20no%20words?width=1200&height=500&nologo=true&seed=42"
          alt="Colorful slime collection"
          className="w-full h-[400px] md:h-[500px] object-cover object-center"
          crossOrigin="anonymous"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-transparent flex items-start">
          <div className="p-8 md:p-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-slime-primary via-slime-secondary to-slime-accent bg-clip-text text-transparent drop-shadow-lg">
              Welcome to rainbowslimeshop.com!
            </h1>
            <p className="text-lg md:text-xl text-white/95 max-w-2xl drop-shadow-md">
              Discover our amazing collection of slime in multiple sizes and
              colors. Stretchy, satisfying, and endlessly fun!
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-center">Our Slime Collection</h2>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[500px] rounded-lg" />
            ))}
          </div>
        )}

        {isError && (
          <Alert variant="destructive">
            <AlertDescription>
              Failed to load products:{" "}
              {error?.message || "Please try again later."}
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !isError && products && products.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {!isLoading && !isError && products && products.length === 0 && (
          <Alert>
            <AlertDescription>
              No products available at the moment. Please check back later or
              contact the admin to initialize the product catalog!
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
