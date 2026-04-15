import Stripe "mo:caffeineai-stripe/stripe";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";

// Ensure persistent product storage survives upgrades

actor {
  public type ShoppingItem = Stripe.ShoppingItem;

  public type Color = {
    #pink;
    #purple;
    #blue;
    #red;
    #teal;
    #white;
    #clear;
    #orange;
    #yellow;
    #green;
  };

  public type Size = {
    #small;
    #medium;
    #large;
  };

  public type ProductVariant = {
    color : Color;
    size : Size;
    priceInCents : Nat;
    images : [Text];
    inStock : Bool;
  };

  public type Product = {
    id : Text;
    name : Text;
    description : ?Text;
    currency : Text;
    imageUrl : ?Text;
    variants : [ProductVariant];
  };

  public type CartItem = {
    productId : Text;
    variant : ProductVariant;
    quantity : Nat;
  };

  public type ShoppingCart = {
    items : [CartItem];
  };

  public type UserProfile = {
    name : Text;
    email : ?Text;
    shippingAddress : ?Text;
  };

  public type Tutorial = {
    id : Text;
    title : Text;
    description : Text;
    videoUrl : Text;
    instructions : Text;
  };

  // Persistent state
  var productCatalog = Map.empty<Text, Product>();
  var carts = Map.empty<Blob, ShoppingCart>();
  var userProfiles = Map.empty<Principal, UserProfile>();
  var stripeConfiguration : ?Stripe.StripeConfiguration = null;
  var tutorials = Map.empty<Text, Tutorial>();

  // Track admin principals explicitly so we can list and count them
  var adminPrincipals = Map.empty<Principal, Bool>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinObjectStorage();

  // Seed the hardcoded initial admin on first deploy if no admins exist
  let initialAdminPrincipal = Principal.fromText("4bynj-oonrw-yexho-rivkk-rtmgp-dkm6v-4iqzs-vnqrk-kbd5w-3bswf-yqe");
  if (adminPrincipals.size() == 0) {
    adminPrincipals.add(initialAdminPrincipal, true);
  };

  // Product management
  public shared ({ caller }) func addProduct(product : Product) : async () {
    checkAdminAccess(caller);
    productCatalog.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    checkAdminAccess(caller);
    if (not productCatalog.containsKey(product.id)) {
      Runtime.trap("Product not found");
    };
    productCatalog.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    checkAdminAccess(caller);
    if (not productCatalog.containsKey(productId)) {
      Runtime.trap("Product not found");
    };
    productCatalog.remove(productId);
  };

  public query func getProducts() : async [Product] {
    productCatalog.values().toArray();
  };

  public query func getProduct(productId : Text) : async ?Product {
    productCatalog.get(productId);
  };

  // Cart management
  public shared ({ caller }) func addToCart(items : [CartItem]) : async () {
    checkUserAccess(caller);
    carts.add(caller.toBlob(), { items });
  };

  public query ({ caller }) func getCart() : async ?ShoppingCart {
    checkUserAccess(caller);
    carts.get(caller.toBlob());
  };

  public shared ({ caller }) func clearCart() : async () {
    checkUserAccess(caller);
    carts.remove(caller.toBlob());
  };

  // Checkout
  public shared ({ caller }) func createCheckoutSession(items : [ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    checkUserAccess(caller);
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    checkUserAccess(caller);
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  // Stripe configuration
  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    checkAdminAccess(caller);
    stripeConfiguration := ?config;
  };

  public query func isStripeConfigured() : async Bool {
    stripeConfiguration != null;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfiguration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  // User profile management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    checkUserAccess(caller);
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view other users profiles");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    checkUserAccess(caller);
    userProfiles.add(caller, profile);
  };

  // Tutorial management
  public shared ({ caller }) func addTutorial(tutorial : Tutorial) : async () {
    checkAdminAccess(caller);
    tutorials.add(tutorial.id, tutorial);
  };

  public shared ({ caller }) func updateTutorial(tutorial : Tutorial) : async () {
    checkAdminAccess(caller);
    if (not tutorials.containsKey(tutorial.id)) {
      Runtime.trap("Tutorial not found");
    };
    tutorials.add(tutorial.id, tutorial);
  };

  public shared ({ caller }) func deleteTutorial(tutorialId : Text) : async () {
    checkAdminAccess(caller);
    if (not tutorials.containsKey(tutorialId)) {
      Runtime.trap("Tutorial not found");
    };
    tutorials.remove(tutorialId);
  };

  public query func getTutorials() : async [Tutorial] {
    tutorials.values().toArray();
  };

  public query func getTutorial(tutorialId : Text) : async ?Tutorial {
    tutorials.get(tutorialId);
  };

  // Admin management
  public shared ({ caller }) func addAdmin(newAdmin : Principal) : async () {
    checkAdminAccess(caller);
    adminPrincipals.add(newAdmin, true);
  };

  public shared ({ caller }) func removeAdmin(admin : Principal) : async () {
    checkAdminAccess(caller);
    if (adminPrincipals.size() <= 1) {
      Runtime.trap("Cannot remove the only existing admin. Add another admin before removing this one.");
    };
    adminPrincipals.remove(admin);
  };

  public query ({ caller }) func getAdmins() : async [Principal] {
    checkAdminAccess(caller);
    adminPrincipals.keys().toArray();
  };

  // Authorization checks
  func checkAdminAccess(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
  };

  func checkUserAccess(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
  };
};
