import type { Order, Product } from "./types";
import { config } from "./config";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const money = (amount: number) => rupees.format(amount);

const compactRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const shortMoney = (amount: number) => compactRupees.format(amount);

export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const dateAndTime = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

/** "home care" becomes "Home care". */
export const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString("en-IN")} ${count === 1 ? one : many}`;

/** The end of the order id is enough to tell orders apart when read aloud. */
export const orderNumber = (id: string) => `#${id.slice(-6).toUpperCase()}`;

export const customerName = (order: Order) =>
  order.user && typeof order.user === "object" ? order.user.name : "Deleted customer";

export const unitsIn = (order: Order) =>
  order.orderItems.reduce((sum, item) => sum + item.quantity, 0);

/** Older products stored a path on the server, newer ones a full address. */
export const photoUrl = (photo: string) =>
  /^(https?:|\/|data:)/.test(photo) ? photo : `${config.server}/${photo.replace(/\\/g, "/")}`;

export const saving = ({ price, mrp }: Pick<Product, "price" | "mrp">) =>
  mrp && mrp > price ? mrp - price : 0;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Names of the last `length` months, oldest first, ending with this one. */
export const lastMonths = (length: number, today = new Date()) =>
  Array.from({ length }, (_, index) => MONTHS[(today.getMonth() - (length - 1 - index) + 24) % 12]);
