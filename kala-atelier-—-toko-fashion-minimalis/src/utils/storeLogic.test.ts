import test from "node:test";
import assert from "node:assert/strict";
import { APP_CONFIG } from "../../shared/appConfig.js";
import type { Product, CatalogFilters } from "../types/store";
import {
  addCartItem,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartSummary,
  filterAndSortProducts,
  formatRupiah,
  getDiscountPercent,
  getTotalStock,
  getVariantStock,
  removeCartItem,
  updateCartItemQuantity,
  updateCartItemVariant,
  validateCheckoutForm,
} from "./storeLogic";

const products = APP_CONFIG.products as Product[];

const baseFilters: CatalogFilters = {
  category: "Semua",
  search: "",
  size: "",
  color: "",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
  saleOnly: false,
  sort: "featured",
};

test("formatRupiah formats Indonesian currency accurately with zero decimals", () => {
  const formatted = formatRupiah(1290000);
  assert.match(formatted, /Rp/);
  assert.match(formatted, /1\.290\.000/);
});

test("variant stock lookup accurately distinguishes available and out-of-stock combos", () => {
  const blazer = products.find((p) => p.id === "ka-blazer-01")!;
  assert.equal(getVariantStock(blazer, "Obsidian Charcoal", "M"), 8);
  assert.equal(getVariantStock(blazer, "Obsidian Charcoal", "XL"), 0);
  assert.equal(getVariantStock(blazer, "Warm Camel", "XL"), 1);
  assert.equal(getTotalStock(blazer), 29);
});

test("getDiscountPercent computes integer discount accurately", () => {
  assert.equal(getDiscountPercent(1290000, 1490000), 13);
  assert.equal(getDiscountPercent(685000, null), 0);
});

test("addCartItem enforces size/color selection, stock limits, and stores color-specific image", () => {
  const blazer = products.find((p) => p.id === "ka-blazer-01")!;
  const camelColor = blazer.colors.find((c) => c.name === "Warm Camel")!;
  const charcoalColor = blazer.colors.find((c) => c.name === "Obsidian Charcoal")!;

  const missingColor = addCartItem([], blazer, "", "M", 1);
  assert.equal(missingColor.cart.length, 0);
  assert.ok(missingColor.error);

  const missingSize = addCartItem([], blazer, "Obsidian Charcoal", "", 1);
  assert.equal(missingSize.cart.length, 0);
  assert.ok(missingSize.error);

  const oos = addCartItem([], blazer, "Obsidian Charcoal", "XL", 1);
  assert.equal(oos.cart.length, 0);
  assert.ok(oos.error);

  const overStock = addCartItem([], blazer, "Warm Camel", "XL", 2);
  assert.equal(overStock.cart.length, 0);
  assert.ok(overStock.error);

  const valid = addCartItem([], blazer, "Obsidian Charcoal", "M", 2);
  assert.equal(valid.error, undefined);
  assert.equal(valid.cart.length, 1);
  assert.equal(valid.cart[0].quantity, 2);
  assert.equal(valid.cart[0].image, charcoalColor.image);

  const camelAdded = addCartItem([], blazer, "Warm Camel", "S", 1);
  assert.equal(camelAdded.cart[0].image, camelColor.image);

  const merged = addCartItem(valid.cart, blazer, "Obsidian Charcoal", "M", 1);
  assert.equal(merged.cart.length, 1);
  assert.equal(merged.cart[0].quantity, 3);
});

test("cart update quantity, variant swap with image sync, removal, and summary math work correctly", () => {
  const blazer = products.find((p) => p.id === "ka-blazer-01")!;
  const camelColor = blazer.colors.find((c) => c.name === "Warm Camel")!;
  const tee = products.find((p) => p.id === "ka-tee-06")!;

  let cart = addCartItem([], blazer, "Obsidian Charcoal", "M", 1).cart;
  cart = addCartItem(cart, tee, "Terracotta Clay", "L", 2).cart;

  const summary = calculateCartSummary(cart);
  assert.equal(summary.totalItems, 3);
  assert.equal(summary.subtotal, 1290000 + 345000 * 2);
  assert.equal(summary.savings, 200000);

  const capCheck = updateCartItemQuantity(cart, cart[0].key, 99, products);
  assert.ok(capCheck.error);
  assert.equal(capCheck.cart[0].quantity, 1);

  const swapCheck = updateCartItemVariant(cart, cart[0].key, "Warm Camel", "S", products);
  assert.equal(swapCheck.error, undefined);
  assert.equal(swapCheck.cart[0].color, "Warm Camel");
  assert.equal(swapCheck.cart[0].size, "S");
  assert.equal(swapCheck.cart[0].image, camelColor.image);

  const afterRemove = removeCartItem(swapCheck.cart, swapCheck.cart[1].key);
  assert.equal(afterRemove.length, 1);
});

test("filterAndSortProducts handles category, search, sale, price range, and sort", () => {
  const outerwear = filterAndSortProducts(products, {
    ...baseFilters,
    category: "Outerwear",
  });
  assert.equal(outerwear.length, 2);

  const searchLinen = filterAndSortProducts(products, {
    ...baseFilters,
    search: "linen",
  });
  assert.ok(searchLinen.length >= 2);

  const saleItems = filterAndSortProducts(products, {
    ...baseFilters,
    saleOnly: true,
  });
  assert.equal(saleItems.length, 3);

  const sortedAsc = filterAndSortProducts(products, {
    ...baseFilters,
    sort: "price_asc",
  });
  assert.ok(sortedAsc[0].price <= sortedAsc[sortedAsc.length - 1].price);

  const maxFiltered = filterAndSortProducts(products, {
    ...baseFilters,
    maxPrice: "600000",
  });
  assert.ok(maxFiltered.every((p) => p.price <= 600000));
});

test("validateCheckoutForm rejects empty fields and WhatsApp URL encodes properly", () => {
  const invalid = validateCheckoutForm({ fullName: "", phone: "123", address: "abc", note: "" });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);

  const validCustomer = {
    fullName: "Nadia Putri",
    phone: "081234567890",
    address: "Jl. Senopati No. 12, Jakarta Selatan 12190",
    note: "Tolong dibungkus kertas polos",
  };
  assert.deepEqual(validateCheckoutForm(validCustomer), {});

  const blazer = products.find((p) => p.id === "ka-blazer-01")!;
  const cart = addCartItem([], blazer, "Obsidian Charcoal", "M", 1).cart;
  const msg = buildWhatsAppOrderMessage(cart, validCustomer, "KALA ATELIER");
  assert.ok(msg.includes("Sora Relaxed Linen Blazer"));
  assert.ok(msg.includes("Obsidian Charcoal"));
  assert.ok(msg.includes("Ukuran: M"));
  assert.ok(msg.includes("1.290.000"));

  const url = buildWhatsAppUrl("0812-3456-7890", msg);
  assert.ok(url.startsWith("https://wa.me/6281234567890?text="));
  assert.ok(url.includes(encodeURIComponent("KALA ATELIER")));
});
