import {
  ArrowLeft,
  Edit,
  Link as LinkIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { forwardRef, useImperativeHandle, useState } from "react";
import { Color, type Product, Size } from "../backend";
import {
  useCreateProduct,
  useDeleteProduct,
  useGetProducts,
  useUpdateProduct,
} from "../hooks/useQueries";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

type VariantFormData = {
  color: Color;
  size: Size;
  priceInCents: string;
  images: string[];
  inStock: boolean;
};

type Mode = "view" | "createProduct" | "addVariant" | "edit";

const AVAILABLE_COLORS: { value: Color; label: string }[] = [
  { value: Color.pink, label: "Pink" },
  { value: Color.purple, label: "Purple" },
  { value: Color.blue, label: "Blue" },
  { value: Color.red, label: "Red" },
  { value: Color.teal, label: "Teal" },
  { value: Color.white, label: "White" },
  { value: Color.clear, label: "Clear" },
  { value: Color.orange, label: "Orange" },
  { value: Color.yellow, label: "Yellow" },
  { value: Color.green, label: "Green" },
];

const AVAILABLE_SIZES: { value: Size; label: string }[] = [
  { value: Size.small, label: "Small" },
  { value: Size.medium, label: "Medium" },
  { value: Size.large, label: "Large" },
];

export interface ProductManagementHandle {
  triggerCreateProduct: () => void;
  triggerAddVariant: () => void;
}

export const ProductManagement = forwardRef<ProductManagementHandle>(
  (_, ref) => {
    const { data: products, isLoading } = useGetProducts();
    const createProduct = useCreateProduct();
    const updateProduct = useUpdateProduct();
    const deleteProduct = useDeleteProduct();

    const [mode, setMode] = useState<Mode>("view");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [selectedProductId, setSelectedProductId] = useState<string>("");
    const [formData, setFormData] = useState({ name: "", description: "" });
    const [variants, setVariants] = useState<VariantFormData[]>([
      {
        color: Color.pink,
        size: Size.small,
        priceInCents: "",
        images: [],
        inStock: true,
      },
    ]);
    const [imageInputs, setImageInputs] = useState<{ [key: number]: string }>(
      {},
    );
    const [submitError, setSubmitError] = useState<string | null>(null);

    const resetForm = () => {
      setFormData({ name: "", description: "" });
      setVariants([
        {
          color: Color.pink,
          size: Size.small,
          priceInCents: "",
          images: [],
          inStock: true,
        },
      ]);
      setImageInputs({});
      setMode("view");
      setEditingId(null);
      setSelectedProductId("");
      setSubmitError(null);
    };

    const handleEdit = (product: Product) => {
      setFormData({
        name: product.name,
        description: product.description || "",
      });
      setVariants(
        product.variants.map((v) => ({
          color: v.color,
          size: v.size,
          priceInCents: v.priceInCents.toString(),
          images: v.images || [],
          inStock: v.inStock,
        })),
      );
      setImageInputs({});
      setEditingId(product.id);
      setMode("edit");
      setSubmitError(null);
      setTimeout(() => {
        document
          .getElementById("product-form")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    };

    const handleAddVariantRow = () => {
      setVariants([
        ...variants,
        {
          color: Color.pink,
          size: Size.small,
          priceInCents: "",
          images: [],
          inStock: true,
        },
      ]);
    };

    const handleRemoveVariantRow = (index: number) => {
      if (variants.length > 1) {
        setVariants(variants.filter((_, i) => i !== index));
        const newImageInputs = { ...imageInputs };
        delete newImageInputs[index];
        setImageInputs(newImageInputs);
      }
    };

    const handleVariantChange = (
      index: number,
      field: keyof VariantFormData,
      value: string | Color | Size | boolean,
    ) => {
      const newVariants = [...variants];
      newVariants[index] = { ...newVariants[index], [field]: value };
      setVariants(newVariants);
    };

    const handleFileUpload = (index: number, file: File) => {
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        const newVariants = [...variants];
        newVariants[index].images = [...newVariants[index].images, base64];
        setVariants(newVariants);
      };
      reader.readAsDataURL(file);
    };

    const handleAddImageUrl = (index: number) => {
      const url = imageInputs[index]?.trim();
      if (!url) return;
      const newVariants = [...variants];
      newVariants[index].images = [...newVariants[index].images, url];
      setVariants(newVariants);
      setImageInputs({ ...imageInputs, [index]: "" });
    };

    const handleRemoveImage = (variantIndex: number, imageIndex: number) => {
      const newVariants = [...variants];
      newVariants[variantIndex].images = newVariants[
        variantIndex
      ].images.filter((_, i) => i !== imageIndex);
      setVariants(newVariants);
    };

    const validateVariants = (
      variantsToValidate: VariantFormData[],
    ): boolean => {
      const combinations = new Set<string>();
      for (const variant of variantsToValidate) {
        const key = `${variant.color}-${variant.size}`;
        if (combinations.has(key)) {
          alert(
            `Duplicate variant found: ${variant.color} ${variant.size}. Each color+size combination must be unique.`,
          );
          return false;
        }
        combinations.add(key);
      }
      return true;
    };

    const isMutating = createProduct.isPending || updateProduct.isPending;

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError(null);

      if (mode === "addVariant") {
        if (!selectedProductId) {
          alert("Please select a product");
          return;
        }
        const selectedProduct = products?.find(
          (p) => p.id === selectedProductId,
        );
        if (!selectedProduct) {
          alert("Selected product not found");
          return;
        }
        if (variants.length === 0) {
          alert("Please add at least one variant");
          return;
        }
        for (const variant of variants) {
          if (
            !variant.priceInCents ||
            Number.isNaN(Number(variant.priceInCents))
          ) {
            alert("Please enter valid prices for all variants");
            return;
          }
        }
        if (!validateVariants(variants)) return;

        const existingCombinations = new Set(
          selectedProduct.variants.map((v) => `${v.color}-${v.size}`),
        );
        for (const variant of variants) {
          const key = `${variant.color}-${variant.size}`;
          if (existingCombinations.has(key)) {
            alert(
              `Variant ${variant.color} ${variant.size} already exists in this product.`,
            );
            return;
          }
        }

        const updatedProduct: Product = {
          ...selectedProduct,
          variants: [
            ...selectedProduct.variants,
            ...variants.map((v) => ({
              color: v.color,
              size: v.size,
              priceInCents: BigInt(v.priceInCents),
              images: v.images,
              inStock: v.inStock,
            })),
          ],
        };

        try {
          await updateProduct.mutateAsync(updatedProduct);
          resetForm();
        } catch (error) {
          setSubmitError(
            `Failed to add variants: ${error instanceof Error ? error.message : String(error)}`,
          );
        }
        return;
      }

      if (!formData.name.trim()) {
        alert("Please enter a product name");
        return;
      }
      if (variants.length === 0) {
        alert("Please add at least one variant");
        return;
      }
      for (const variant of variants) {
        if (
          !variant.priceInCents ||
          Number.isNaN(Number(variant.priceInCents))
        ) {
          alert("Please enter valid prices for all variants");
          return;
        }
      }
      if (!validateVariants(variants)) return;

      const product: Product = {
        id: editingId || `product-${Date.now()}`,
        name: formData.name,
        description: formData.description || undefined,
        currency: "USD",
        imageUrl: undefined,
        variants: variants.map((v) => ({
          color: v.color,
          size: v.size,
          priceInCents: BigInt(v.priceInCents),
          images: v.images,
          inStock: v.inStock,
        })),
      };

      try {
        if (mode === "edit" && editingId) {
          await updateProduct.mutateAsync(product);
        } else {
          await createProduct.mutateAsync(product);
        }
        resetForm();
      } catch (error) {
        setSubmitError(
          `Failed to ${mode === "edit" ? "update" : "create"} product: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    };

    const handleDelete = async (productId: string) => {
      if (!confirm("Are you sure you want to delete this product?")) return;
      try {
        await deleteProduct.mutateAsync(productId);
      } catch (error) {
        alert(
          `Failed to delete product: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    };

    useImperativeHandle(ref, () => ({
      triggerCreateProduct: () => {
        resetForm();
        setMode("createProduct");
        setTimeout(() => {
          document
            .getElementById("product-form")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
      triggerAddVariant: () => {
        resetForm();
        setMode("addVariant");
        setTimeout(() => {
          document
            .getElementById("product-form")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
    }));

    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">
            Loading products...
          </span>
        </div>
      );
    }

    const getFormTitle = () => {
      switch (mode) {
        case "createProduct":
          return "Create New Product";
        case "addVariant":
          return "Add Variant to Product";
        case "edit":
          return "Edit Product";
        default:
          return "Product Management";
      }
    };

    const getFormDescription = () => {
      switch (mode) {
        case "createProduct":
          return "Create a new product with variants (colors and sizes)";
        case "addVariant":
          return "Select a product and add new color or size variants";
        case "edit":
          return "Update product details and variants";
        default:
          return "Manage your product catalog";
      }
    };

    return (
      <div className="space-y-8">
        {mode !== "view" && (
          <Card id="product-form">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={resetForm}
                  className="shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle>{getFormTitle()}</CardTitle>
                  <CardDescription>{getFormDescription()}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {mode === "addVariant" && (
                  <div className="space-y-2">
                    <Label htmlFor="product-select">Select Product</Label>
                    <Select
                      value={selectedProductId}
                      onValueChange={setSelectedProductId}
                    >
                      <SelectTrigger id="product-select">
                        <SelectValue placeholder="Choose a product to add variants to" />
                      </SelectTrigger>
                      <SelectContent>
                        {products?.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedProductId && (
                      <p className="text-xs text-muted-foreground">
                        Current variants:{" "}
                        {products?.find((p) => p.id === selectedProductId)
                          ?.variants.length || 0}
                      </p>
                    )}
                  </div>
                )}

                {mode !== "addVariant" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">Product Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Enter product name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        placeholder="Enter product description"
                        rows={3}
                      />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>
                      {mode === "addVariant"
                        ? "New Variants"
                        : "Product Variants"}
                    </Label>
                    <Button
                      type="button"
                      onClick={handleAddVariantRow}
                      size="sm"
                      variant="outline"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Variant
                    </Button>
                  </div>

                  {variants.map((variant, index) => (
                    <Card
                      key={`${variant.color}-${variant.size}-${index}`}
                      className="p-4"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">
                            Variant {index + 1}
                          </h4>
                          {variants.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveVariantRow(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Color</Label>
                            <Select
                              value={variant.color}
                              onValueChange={(value) =>
                                handleVariantChange(
                                  index,
                                  "color",
                                  value as Color,
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {AVAILABLE_COLORS.map((color) => (
                                  <SelectItem
                                    key={color.value}
                                    value={color.value}
                                  >
                                    {color.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>Size</Label>
                            <Select
                              value={variant.size}
                              onValueChange={(value) =>
                                handleVariantChange(
                                  index,
                                  "size",
                                  value as Size,
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {AVAILABLE_SIZES.map((size) => (
                                  <SelectItem
                                    key={size.value}
                                    value={size.value}
                                  >
                                    {size.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Price (in cents)</Label>
                          <Input
                            type="number"
                            value={variant.priceInCents}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "priceInCents",
                                e.target.value,
                              )
                            }
                            placeholder="e.g. 1299 for $12.99"
                            min="0"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`inStock-${index}`}
                            checked={variant.inStock}
                            onCheckedChange={(checked) =>
                              handleVariantChange(index, "inStock", !!checked)
                            }
                          />
                          <Label htmlFor={`inStock-${index}`}>In Stock</Label>
                        </div>

                        <div className="space-y-2">
                          <Label>Images</Label>
                          <div className="flex gap-2">
                            <Input
                              value={imageInputs[index] || ""}
                              onChange={(e) =>
                                setImageInputs({
                                  ...imageInputs,
                                  [index]: e.target.value,
                                })
                              }
                              placeholder="Paste image URL"
                              className="flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddImageUrl(index)}
                            >
                              <LinkIcon className="h-4 w-4" />
                            </Button>
                            <label className="cursor-pointer">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                              >
                                <span>
                                  <Upload className="h-4 w-4" />
                                </span>
                              </Button>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileUpload(index, file);
                                }}
                              />
                            </label>
                          </div>

                          {variant.images.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {variant.images.map((img, imgIndex) => (
                                <div key={img} className="relative group">
                                  <img
                                    src={img}
                                    alt={`Variant ${index + 1}, item ${imgIndex + 1}`}
                                    className="w-16 h-16 object-cover rounded border"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveImage(index, imgIndex)
                                    }
                                    className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-4 h-4 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {submitError && (
                  <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
                    {submitError}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={isMutating || updateProduct.isPending}
                  >
                    {isMutating || updateProduct.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : mode === "edit" ? (
                      "Update Product"
                    ) : mode === "addVariant" ? (
                      "Add Variants"
                    ) : (
                      "Create Product"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={isMutating || updateProduct.isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Product List */}
        <Card>
          <CardHeader>
            <CardTitle>Product Catalog</CardTitle>
            <CardDescription>
              {products?.length === 0
                ? "No products yet. Create your first product above."
                : `${products?.length} product${(products?.length ?? 0) !== 1 ? "s" : ""} in catalog`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!products || products.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>
                  No products found. Use the "Create Product" button to add your
                  first product.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <Card key={product.id} className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {product.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {product.variants.map((variant) => (
                            <span
                              key={`${variant.color}-${variant.size}`}
                              className="inline-flex items-center gap-1 text-xs bg-muted px-2 py-0.5 rounded-full"
                            >
                              {variant.color} / {variant.size} — $
                              {(Number(variant.priceInCents) / 100).toFixed(2)}
                              {!variant.inStock && (
                                <span className="text-destructive font-medium">
                                  {" "}
                                  (out of stock)
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(product)}
                          disabled={deleteProduct.isPending}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(product.id)}
                          disabled={deleteProduct.isPending}
                        >
                          {deleteProduct.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  },
);

ProductManagement.displayName = "ProductManagement";
