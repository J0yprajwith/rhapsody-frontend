export type User = {
  _id: string;
  name: string;
  email: string;
  photo?: string;
  role: "admin" | "user";
  gender?: string;
  dob?: string;
  createdAt: string;
};

export type Product = {
  _id: string;
  name: string;
  description?: string;
  photo: string;
  price: number;
  mrp?: number;
  unit?: string;
  stock: number;
  category: string;
};

export type Category = { name: string; count: number; photos: string[] };

export type CartItem = Pick<Product, "name" | "photo" | "price" | "unit" | "stock"> & {
  productId: string;
  quantity: number;
};

export type ShippingInfo = {
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  phone: string;
};

export type QuoteLine = {
  productId: string;
  name: string;
  photo: string;
  price: number;
  quantity: number;
  stock: number;
  problem?: string;
};

export type Quote = {
  lines: QuoteLine[];
  removed: string[];
  subtotal: number;
  tax: number;
  shippingCharges: number;
  discount: number;
  total: number;
  freeDeliveryAbove: number;
  coupon?: string;
  couponProblem?: string;
};

export type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";

export type Order = {
  _id: string;
  orderItems: {
    _id: string;
    name: string;
    photo: string;
    price: number;
    quantity: number;
    productId: string;
  }[];
  shippingInfo: Omit<ShippingInfo, "phone"> & { phone?: string };
  subtotal: number;
  tax: number;
  shippingCharges: number;
  discount: number;
  total: number;
  coupon?: string;
  status: OrderStatus;
  refund?: "pending" | "refunded" | "manual";
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  // Null once the customer's account has been deleted.
  user: { _id: string; name: string; email?: string } | string | null;
};

export type Coupon = {
  _id: string;
  code: string;
  amount: number;
  minOrder?: number;
  maxUses?: number;
  used?: number;
};

type Share = { name: string; count: number; percent: number };

export type DashboardStats = {
  count: { revenue: number; order: number; product: number; user: number };
  changePercent: { revenue: number; order: number; product: number; user: number };
  chart: { order: number[]; revenue: number[] };
  categories: Share[];
  userRatio: { male: number; female: number; other: number; unknown: number };
  latestOrders: {
    _id: string;
    customer: string;
    quantity: number;
    amount: number;
    status: OrderStatus;
  }[];
  lowStock: Pick<Product, "_id" | "name" | "photo" | "stock">[];
};

export type PieCharts = {
  orderStatus: { processing: number; shipped: number; delivered: number; cancelled: number };
  categories: Share[];
  stock: { inStock: number; soldOut: number };
  revenue: { products: number; tax: number; delivery: number };
  ages: { under20: number; from20to39: number; over40: number; unknown: number };
  roles: { admin: number; customer: number };
};

export type BarCharts = { products: number[]; users: number[]; orders: number[] };
export type LineCharts = {
  products: number[];
  users: number[];
  revenue: number[];
  discount: number[];
};
