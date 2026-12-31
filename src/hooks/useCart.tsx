import { useEffect } from "react";
import toast from "react-hot-toast";
import type { CartItem, Product } from "../lib/types";
import { useQuoteQuery } from "../redux/api";
import { addItem, cartCount, refreshItems, restoreItem, setQuantity } from "../redux/cart";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { useSettled } from "./useSettled";

export const useCart = () => {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart);

  const change = (item: CartItem, quantity: number) => {
    const index = cart.items.findIndex((i) => i.productId === item.productId);
    dispatch(setQuantity({ productId: item.productId, quantity }));
    if (quantity > 0) return;

    toast(
      (t) => (
        <span className="toast-undo">
          Removed {item.name}
          <button
            type="button"
            onClick={() => {
              dispatch(restoreItem({ item, index }));
              toast.dismiss(t.id);
            }}
          >
            Undo
          </button>
        </span>
      ),
      { id: "removed" }
    );
  };

  return {
    ...cart,
    count: cartCount(cart),
    itemFor: (productId: string) => cart.items.find((i) => i.productId === productId),
    add: ({ _id, name, photo, price, unit, stock }: Product, quantity = 1) =>
      dispatch(addItem({ productId: _id, name, photo, price, unit, stock, quantity })),
    change,
  };
};

/**
 * The real price of the cart, worked out by the server. Also brings the cart up
 * to date when a price or the stock has moved since something was added.
 */
export const useQuote = () => {
  const dispatch = useAppDispatch();
  const { items, coupon } = useAppSelector((state) => state.cart);

  // Wait for a pause, so tapping + five times asks for one price and not five.
  const key = useSettled(
    JSON.stringify({
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      coupon: coupon || undefined,
    }),
    250
  );
  const { data, currentData, isFetching, error, refetch } = useQuoteQuery(JSON.parse(key), {
    skip: items.length === 0,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (currentData) dispatch(refreshItems(currentData));
  }, [currentData, dispatch]);

  return {
    quote: items.length > 0 ? data : undefined,
    settled: Boolean(currentData) && !isFetching,
    error,
    refetch,
  };
};
