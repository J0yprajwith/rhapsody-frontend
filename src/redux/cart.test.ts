import { describe, expect, it } from "vitest";
import type { CartItem } from "../lib/types";
import {
  addItem,
  cartCount,
  cartReducer,
  cartValue,
  emptyBasket,
  emptyCart,
  forgetCart,
  refreshItems,
  restoreItem,
  saveShipping,
  setQuantity,
} from "./cart";

const honey: CartItem = {
  productId: "honey",
  name: "Forest Honey",
  photo: "/products/forest-honey.svg",
  price: 300,
  stock: 5,
  quantity: 1,
};
const soap: CartItem = { ...honey, productId: "soap", name: "Soap", price: 40, stock: 2 };

const run = (...actions: Parameters<typeof cartReducer>[1][]) =>
  actions.reduce(cartReducer, emptyCart);

describe("cart", () => {
  it("adds to a product that is already there instead of starting over", () => {
    const cart = run(addItem(honey), setQuantity({ productId: "honey", quantity: 3 }), addItem(honey));
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(4);
  });

  it("never holds more than the stock", () => {
    expect(run(addItem({ ...honey, quantity: 9 })).items[0].quantity).toBe(5);
    expect(
      run(addItem(soap), setQuantity({ productId: "soap", quantity: 8 })).items[0].quantity
    ).toBe(2);
    expect(run(addItem({ ...honey, stock: 0 })).items).toHaveLength(0);
  });

  it("counts units and adds up the value", () => {
    const cart = run(addItem(honey), addItem({ ...soap, quantity: 2 }));
    expect(cartCount(cart)).toBe(3);
    expect(cartValue(cart)).toBe(380);
  });

  it("removes at zero, and undo puts the line back in its place", () => {
    const removed = run(addItem(honey), addItem(soap), setQuantity({ productId: "honey", quantity: 0 }));
    expect(removed.items.map((i) => i.productId)).toEqual(["soap"]);
    const restored = cartReducer(removed, restoreItem({ item: honey, index: 0 }));
    expect(restored.items.map((i) => i.productId)).toEqual(["honey", "soap"]);
  });

  it("takes new prices and stock from the server and drops what is gone", () => {
    const cart = run(
      addItem(honey),
      addItem(soap),
      refreshItems({ lines: [{ ...honey, price: 320, stock: 1 }], removed: ["soap"] })
    );
    expect(cart.items).toEqual([{ ...honey, price: 320, stock: 1 }]);
  });

  it("keeps the address after an order but forgets everything on log out", () => {
    const address = { ...emptyCart.shippingInfo, city: "Hyderabad" };
    const full = run(addItem(honey), saveShipping(address));
    expect(cartReducer(full, emptyBasket())).toMatchObject({ items: [], shippingInfo: address });
    expect(cartReducer(full, forgetCart())).toEqual(emptyCart);
  });
});
