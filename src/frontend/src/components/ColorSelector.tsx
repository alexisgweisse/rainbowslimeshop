import { X } from "lucide-react";
import type { Color, ProductVariant, Size } from "../backend";
import { cn } from "../lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface ColorSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant;
  onSelectVariant: (variant: ProductVariant) => void;
  selectedSize?: Size;
}

const colorStyles: Record<string, string> = {
  pink: "bg-pink-400 hover:bg-pink-500",
  purple: "bg-purple-500 hover:bg-purple-600",
  blue: "bg-blue-500 hover:bg-blue-600",
  red: "bg-red-500 hover:bg-red-600",
  teal: "bg-teal-500 hover:bg-teal-600",
  white: "bg-white hover:bg-gray-50 border-gray-300",
  clear: "bg-gray-300 hover:bg-gray-400",
  orange: "bg-orange-500 hover:bg-orange-600",
  yellow: "bg-yellow-400 hover:bg-yellow-500",
  green: "bg-green-500 hover:bg-green-600",
};

const colorNames: Record<string, string> = {
  pink: "Pink",
  purple: "Purple",
  blue: "Blue",
  red: "Red",
  teal: "Teal",
  white: "White",
  clear: "Clear",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
};

export function ColorSelector({
  variants,
  selectedVariant,
  onSelectVariant,
  selectedSize,
}: ColorSelectorProps) {
  // Get unique colors from variants
  const uniqueColors = Array.from(new Set(variants.map((v) => v.color)));

  if (uniqueColors.length <= 1) return null;

  // Check if a color is completely out of stock (all variants with this color are out of stock)
  const isColorCompletelyOutOfStock = (color: Color): boolean => {
    const colorVariants = variants.filter((v) => v.color === color);
    return colorVariants.length > 0 && colorVariants.every((v) => !v.inStock);
  };

  // Check if a color is out of stock for the currently selected size
  const isColorOutOfStockForSize = (color: Color): boolean => {
    if (!selectedSize) return false;

    const variant = variants.find(
      (v) => v.color === color && v.size === selectedSize,
    );
    return variant ? !variant.inStock : false;
  };

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-muted-foreground">
        Select Color:
      </span>
      <TooltipProvider>
        <div className="flex gap-2 flex-wrap">
          {uniqueColors.map((color) => {
            const colorStr = color.toString();
            const isSelected = selectedVariant.color === color;
            const isWhite = colorStr === "white";
            const isCompletelyOutOfStock = isColorCompletelyOutOfStock(color);
            const isOutOfStockForSize = isColorOutOfStockForSize(color);

            // Show X overlay if completely out of stock OR out of stock for selected size
            const showXOverlay = isCompletelyOutOfStock || isOutOfStockForSize;

            const colorButton = (
              <button
                type="button"
                key={colorStr}
                onClick={() => {
                  // Allow clicking even if out of stock for current size
                  // This lets users switch to the color and then choose a different size

                  // Find a variant with this color (prefer same size if in stock, otherwise any in-stock size)
                  const sameColorSameSize = variants.find(
                    (v) =>
                      v.color === color &&
                      v.size === selectedVariant.size &&
                      v.inStock,
                  );
                  const sameColorAnySize = variants.find(
                    (v) => v.color === color && v.inStock,
                  );
                  const sameColorPreferredSize =
                    sameColorSameSize || sameColorAnySize;

                  // If completely out of stock, still allow switching to show all sizes unavailable
                  const fallbackVariant = variants.find(
                    (v) => v.color === color,
                  );

                  const newVariant = sameColorPreferredSize || fallbackVariant;

                  if (newVariant) {
                    onSelectVariant(newVariant);
                  }
                }}
                disabled={isCompletelyOutOfStock}
                className={cn(
                  "w-10 h-10 rounded-full transition-all relative",
                  colorStyles[colorStr] || "bg-gray-400",
                  isWhite ? "border-2" : "border-2",
                  isSelected
                    ? "border-foreground ring-2 ring-offset-2 ring-foreground scale-110"
                    : isWhite
                      ? "border-gray-300 hover:scale-105"
                      : "border-border hover:scale-105",
                  isCompletelyOutOfStock &&
                    "opacity-50 cursor-not-allowed hover:scale-100",
                  !isCompletelyOutOfStock &&
                    isOutOfStockForSize &&
                    "hover:scale-105 cursor-pointer",
                )}
                aria-label={`Select ${colorNames[colorStr] || colorStr} color`}
              >
                {showXOverlay && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <X className="w-6 h-6 text-destructive stroke-[3]" />
                  </div>
                )}
              </button>
            );

            // Wrap with tooltip if out of stock for selected size (but not completely out of stock)
            if (isOutOfStockForSize && !isCompletelyOutOfStock) {
              return (
                <Tooltip key={colorStr}>
                  <TooltipTrigger asChild>{colorButton}</TooltipTrigger>
                  <TooltipContent>
                    <p>Out of stock in this size</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            // Show different tooltip for completely out of stock
            if (isCompletelyOutOfStock) {
              return (
                <Tooltip key={colorStr}>
                  <TooltipTrigger asChild>{colorButton}</TooltipTrigger>
                  <TooltipContent>
                    <p>{colorNames[colorStr] || colorStr} - Out of Stock</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            // No tooltip for in-stock colors
            return colorButton;
          })}
        </div>
      </TooltipProvider>
      <p className="text-xs text-muted-foreground">
        Selected:{" "}
        {colorNames[selectedVariant.color.toString()] ||
          selectedVariant.color.toString()}
        {!selectedVariant.inStock && (
          <span className="text-destructive ml-1">(Out of Stock)</span>
        )}
      </p>
    </div>
  );
}
