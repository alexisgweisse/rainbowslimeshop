import type { Color, ProductVariant } from "../backend";

/**
 * Maps product IDs and color variants to their corresponding image assets.
 * Returns the appropriate image path for display.
 */
export function getProductImageUrl(
  productId: string,
  color?: Color,
  size?: string,
): string {
  // For fluffy slime products with color variants
  if (productId === "fluffy_slime" && color) {
    const colorName = color.toString().toLowerCase();
    return `/assets/generated/fluffy-slime-${colorName}.dim_400x400.png`;
  }

  // For classic pink slime products (size-based)
  if (productId.startsWith("classic_pink_")) {
    const sizeMatch = productId.match(/_(small|medium|large)$/);
    if (sizeMatch) {
      const size = sizeMatch[1];
      return `/assets/generated/slime-${size}.dim_400x400.png`;
    }
  }

  // Fallback based on size
  const sizeImageMap: Record<string, string> = {
    small: "/assets/generated/slime-small.dim_400x400.png",
    medium: "/assets/generated/slime-medium.dim_400x400.png",
    large: "/assets/generated/slime-large.dim_400x400.png",
  };

  if (size && sizeImageMap[size]) {
    return sizeImageMap[size];
  }

  // Fallback to default
  return "/assets/generated/slime-small.dim_400x400.png";
}

/**
 * Checks if a product has multiple color variants
 */
export function hasColorVariants(variants: ProductVariant[]): boolean {
  if (!variants || variants.length === 0) return false;

  const uniqueColors = new Set(variants.map((v) => v.color));
  return uniqueColors.size > 1;
}

/**
 * Checks if a product has multiple size variants for any color
 */
export function hasSizeVariants(variants: ProductVariant[]): boolean {
  if (!variants || variants.length === 0) return false;

  // Group variants by color and check if any color has multiple sizes
  const colorSizeMap = new Map<string, Set<string>>();

  for (const v of variants) {
    const colorStr = v.color.toString();
    if (!colorSizeMap.has(colorStr)) {
      colorSizeMap.set(colorStr, new Set());
    }
    colorSizeMap.get(colorStr)!.add(v.size.toString());
  }

  // Check if any color has more than one size
  for (const sizes of colorSizeMap.values()) {
    if (sizes.size > 1) return true;
  }

  return false;
}

/**
 * Gets unique colors from product variants
 */
export function getUniqueColors(variants: ProductVariant[]): Color[] {
  if (!variants || variants.length === 0) return [];

  const uniqueColors = new Set<Color>();
  for (const v of variants) {
    if (v.color) uniqueColors.add(v.color);
  }

  return Array.from(uniqueColors);
}
