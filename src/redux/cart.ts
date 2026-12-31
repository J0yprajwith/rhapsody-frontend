import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, QuoteLine, ShippingInfo } from "../lib/types";

export type CartState = {
  items: CartItem[];
  coupon: string;
  shippingInfo: ShippingInfo;
  // The panel that docks beside the shop on wide screens.
  panelOpen: boolean;
};

export const emptyCart: CartState = {
  items: [],
  coupon: "",
  shippingInfo: { address: "", city: "", state: "", country: "india", pinCode: "", phone: "" },
  panelOpen: false,
};

const cart = createSlice({
  name: "cart",
  initialState: emptyCart,
  reducers: {
    /** Adds to whatever is already there, up to the stock. */
    addItem: (state, { payload }: PayloadAction<CartItem>) => {
      if (state.items.length === 0) state.panelOpen = true;
      const item = state.items.find((i) => i.productId === payload.productId);
      if (item) {
        item.stock = payload.stock;
        item.quantity = Math.min(item.quantity + payload.quantity, payload.stock);
      } else if (payload.stock > 0) {
        state.items.push({ ...payload, quantity: Math.min(payload.quantity, payload.stock) });
      }
    },
    setQuantity: (
      state,
      { payload }: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const item = state.items.find((i) => i.productId === payload.productId);
      if (!item) return;
      if (payload.quantity < 1)
        state.items = state.items.filter((i) => i.productId !== payload.productId);
      else item.quantity = Math.min(payload.quantity, Math.max(item.stock, 1));
    },
    /** Puts a removed line back where it was. */
    restoreItem: (state, { payload }: PayloadAction<{ item: CartItem; index: number }>) => {
      if (!state.items.some((i) => i.productId === payload.item.productId))
        state.items.splice(payload.index, 0, payload.item);
    },
    /** Prices and stock may have moved since a product was added. */
    refreshItems: (
      state,
      { payload }: PayloadAction<{ lines: QuoteLine[]; removed: string[] }>
    ) => {
      state.items = state.items.filter((i) => !payload.removed.includes(i.productId));
      for (const line of payload.lines) {
        const item = state.items.find((i) => i.productId === line.productId);
        if (item) {
          item.name = line.name;
          item.photo = line.photo;
          item.price = line.price;
          item.stock = line.stock;
        }
      }
    },
    setCoupon: (state, { payload }: PayloadAction<string>) => {
      state.coupon = payload;
    },
    saveShipping: (state, { payload }: PayloadAction<ShippingInfo>) => {
      state.shippingInfo = payload;
    },
    setPanelOpen: (state, { payload }: PayloadAction<boolean>) => {
      state.panelOpen = payload;
    },
    /** After an order. The address stays for next time. */
    emptyBasket: (state) => ({ ...emptyCart, shippingInfo: state.shippingInfo }),
    /** After signing out, because someone else may use this device. */
    forgetCart: () => emptyCart,
  },
});

export const cartReducer = cart.reducer;
export const {
  addItem,
  emptyBasket,
  forgetCart,
  refreshItems,
  restoreItem,
  saveShipping,
  setCoupon,
  setPanelOpen,
  setQuantity,
} = cart.actions;

export const cartCount = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

export const cartValue = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
