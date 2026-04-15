import { X } from "lucide-react";
import { type ProductVariant, Size } from "../backend";
import { cn } from "../lib/utils";

interface SizeSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant;
  onSelectVariant: (variant: ProductVariant) => void;
}

const sizeNames: Record<string, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

const sizeOrder: Record<string, number> = {
  small: 1,
  medium: 2,
  large: 3,
};

export function SizeSelector({
  variants,
  selectedVariant,
  onSelectVariant,
}: SizeSelectorProps) {
  console.log("[SizeSelector] Raw variants received:", variants);
  console.log("[SizeSelector] Selected color:", selectedVariant.color);

  // Get variants for the currently selected color
  const variantsForColor = variants.filter(
    (v) => v.color === selectedVariant.color,
  );
  console.log("[SizeSelector] Filtered variants for color:", variantsForColor);

  // Get unique sizes from variants for the currently selected color
  const availableSizes = Array.from(
    new Set(variantsForColor.map((v) => v.size)),
  ).sort((a, b) => {
    const aOrder = sizeOrder[a.toString()] || 0;
    const bOrder = sizeOrder[b.toString()] || 0;
    return aOrder - bOrder;
  });

  console.log("[SizeSelector] Available sizes:", availableSizes);
  console.log("[SizeSelector] Available sizes count:", availableSizes.length);

  // Only show size selector if there are multiple sizes for the current color
  if (availableSizes.length <= 1) {
    console.log(
      "[SizeSelector] Not showing selector - only",
      availableSizes.length,
      "size(s) available",
    );
    return null;
  }

  console.log("[SizeSelector] Rendering size buttons for:", availableSizes);

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-muted-foreground">
        Select Size:
      </span>
      <div className="flex gap-2 flex-wrap">
        {availableSizes.map((size) => {
          const sizeStr = size.toString();
          const isSelected = selectedVariant.size === size;

          // Find the variant with this size and current color
          const variant = variants.find(
            (v) => v.size === size && v.color === selectedVariant.color,
          );

          console.log(
            `[SizeSelector] Looking for variant with size=${sizeStr}, color=${selectedVariant.color}:`,
            variant,
          );

          if (!variant) {
            console.warn(
              `[SizeSelector] No variant found for size=${sizeStr}, color=${selectedVariant.color}`,
            );
            return null;
          }

          const priceInDollars = Number(variant.priceInCents) / 100;
          const isOutOfStock = !variant.inStock;

          return (
            <button
              type="button"
              key={sizeStr}
              onClick={() => {
                if (!isOutOfStock) {
                  onSelectVariant(variant);
                }
              }}
              disabled={isOutOfStock}
              className={cn(
                "px-4 py-2 rounded-lg border-2 transition-all font-medium text-sm relative",
                isSelected
                  ? "border-slime-primary bg-slime-primary text-white scale-105"
                  : "border-border bg-background hover:border-slime-primary/50 hover:scale-105",
                isOutOfStock &&
                  "opacity-50 cursor-not-allowed hover:scale-100 hover:border-border",
              )}
              aria-label={`Select ${sizeNames[sizeStr] || sizeStr} size`}
              title={
                isOutOfStock
                  ? `${sizeNames[sizeStr] || sizeStr} - Out of Stock`
                  : undefined
              }
            >
              <div className="flex flex-col items-center">
                <span>{sizeNames[sizeStr] || sizeStr}</span>
                <span className="text-xs opacity-90">
                  ${priceInDollars.toFixed(2)}
                </span>
              </div>
              {isOutOfStock && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <X className="w-6 h-6 text-destructive stroke-[3]" />
                </div>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Selected:{" "}
        {sizeNames[selectedVariant.size.toString()] ||
          selectedVariant.size.toString()}
        {!selectedVariant.inStock && (
          <span className="text-destructive ml-1">(Out of Stock)</span>
        )}
      </p>
    </div>
  );
}
