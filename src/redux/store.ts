import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { api } from "./api";
import { cartReducer, emptyCart, type CartState } from "./cart";
import { userReducer } from "./user";

const CART_KEY = "rhapsody.cart";

const readCart = (): CartState => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "null");
    if (!Array.isArray(saved?.items)) return emptyCart;
    return { ...emptyCart, ...saved, panelOpen: false };
  } catch {
    // Private windows can refuse storage. An empty cart is fine.
    return emptyCart;
  }
};

export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer, cart: cartReducer, user: userReducer },
  preloadedState: { cart: readCart() },
  middleware: (defaults) => defaults().concat(api.middleware),
});

let savedCart = store.getState().cart;
store.subscribe(() => {
  const { cart } = store.getState();
  if (cart === savedCart) return;
  savedCart = cart;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Nothing to do: the cart still works until the tab is closed.
  }
});

export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
