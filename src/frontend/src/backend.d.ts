import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ShoppingCart {
    items: Array<CartItem>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ProductVariant {
    inStock: boolean;
    color: Color;
    size: Size;
    priceInCents: bigint;
    images: Array<string>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface Tutorial {
    id: string;
    title: string;
    description: string;
    instructions: string;
    videoUrl: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface CartItem {
    productId: string;
    quantity: bigint;
    variant: ProductVariant;
}
export interface UserProfile {
    name: string;
    email?: string;
    shippingAddress?: string;
}
export interface Product {
    id: string;
    name: string;
    description?: string;
    variants: Array<ProductVariant>;
    imageUrl?: string;
    currency: string;
}
export enum Color {
    red = "red",
    blue = "blue",
    orange = "orange",
    clear = "clear",
    pink = "pink",
    teal = "teal",
    purple = "purple",
    green = "green",
    white = "white",
    yellow = "yellow"
}
export enum Size {
    large = "large",
    small = "small",
    medium = "medium"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAdmin(newAdmin: Principal): Promise<void>;
    addProduct(product: Product): Promise<void>;
    addToCart(items: Array<CartItem>): Promise<void>;
    addTutorial(tutorial: Tutorial): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteProduct(productId: string): Promise<void>;
    deleteTutorial(tutorialId: string): Promise<void>;
    getAdmins(): Promise<Array<Principal>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<ShoppingCart | null>;
    getProduct(productId: string): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTutorial(tutorialId: string): Promise<Tutorial | null>;
    getTutorials(): Promise<Array<Tutorial>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    removeAdmin(admin: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateProduct(product: Product): Promise<void>;
    updateTutorial(tutorial: Tutorial): Promise<void>;
}
