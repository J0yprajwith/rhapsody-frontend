import { createApi, fetchBaseQuery, retry } from "@reduxjs/toolkit/query/react";
import { getToken } from "../lib/auth";
import { config } from "../lib/config";
import { errorStatus } from "../lib/errors";
import type {
  BarCharts,
  CartItem,
  Category,
  Coupon,
  DashboardStats,
  LineCharts,
  Order,
  PieCharts,
  Product,
  Quote,
  ShippingInfo,
  User,
} from "../lib/types";

type Message = { success: boolean; message: string };
type CartInput = { items: Pick<CartItem, "productId" | "quantity">[]; coupon?: string };

export type SearchInput = {
  search?: string;
  category?: string;
  price?: number;
  sort?: string;
  inStock?: boolean;
  page?: number;
};

export type CouponInput = { code: string; amount: number; minOrder: number; maxUses: number };

const send = fetchBaseQuery({
  baseUrl: `${config.server}/api/v1/`,
  timeout: 70_000,
  prepareHeaders: async (headers) => {
    const token = await getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

/**
 * The free host puts the API to sleep, and the first request after that can be
 * dropped. Reading again is harmless, so GETs are retried; anything that changes
 * data is sent once.
 */
const baseQuery = retry(send, {
  retryCondition: (error, args, { attempt }) => {
    const method = typeof args === "string" ? "GET" : (args.method ?? "GET");
    const status = errorStatus(error);
    const unreachable = status === "FETCH_ERROR" || status === 502 || status === 503;
    return method === "GET" && unreachable && attempt <= 3;
  },
});

/** Leaves out empty values and encodes the rest, so "home & kitchen" arrives whole. */
const params = (input: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== "" && value !== undefined && value !== false)
  );

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Products", "Orders", "Users", "Coupons", "Stats"],
  endpoints: (build) => ({
    // Account
    signIn: build.mutation<Message & { user: User }, { gender?: string; dob?: string }>({
      query: (body) => ({ url: "user/new", method: "POST", body }),
    }),
    allUsers: build.query<User[], void>({
      query: () => "user/all",
      transformResponse: (res: { users: User[] }) => res.users,
      providesTags: ["Users"],
    }),
    deleteUser: build.mutation<Message, string>({
      query: (id) => ({ url: `user/${id}`, method: "DELETE" }),
      invalidatesTags: ["Users", "Stats"],
    }),

    // Catalogue
    latestProducts: build.query<Product[], void>({
      query: () => "product/latest",
      transformResponse: (res: { products: Product[] }) => res.products,
      providesTags: ["Products"],
    }),
    categories: build.query<Category[], void>({
      query: () => "product/categories",
      transformResponse: (res: { categories: Category[] }) => res.categories,
      providesTags: ["Products"],
    }),
    searchProducts: build.query<
      { products: Product[]; total: number; totalPage: number },
      SearchInput
    >({
      query: (input) => ({ url: "product/all", params: params(input) }),
      providesTags: ["Products"],
    }),
    product: build.query<Product, string>({
      query: (id) => `product/${encodeURIComponent(id)}`,
      transformResponse: (res: { product: Product }) => res.product,
      providesTags: ["Products"],
    }),
    adminProducts: build.query<Product[], void>({
      query: () => "product/admin-products",
      transformResponse: (res: { products: Product[] }) => res.products,
      providesTags: ["Products"],
    }),
    saveProduct: build.mutation<Message, { id?: string; form: FormData }>({
      query: ({ id, form }) => ({
        url: `product/${id ?? "new"}`,
        method: id ? "PUT" : "POST",
        body: form,
      }),
      invalidatesTags: ["Products", "Stats"],
    }),
    deleteProduct: build.mutation<Message, string>({
      query: (id) => ({ url: `product/${id}`, method: "DELETE" }),
      invalidatesTags: ["Products", "Stats"],
    }),

    // Cart and payment
    quote: build.query<Quote, CartInput>({
      query: (body) => ({ url: "payment/quote", method: "POST", body }),
      transformResponse: (res: { quote: Quote }) => res.quote,
      providesTags: ["Products"],
      keepUnusedDataFor: 0,
    }),
    startPayment: build.mutation<
      { clientSecret: string; quote: Quote },
      CartInput & { shippingInfo: ShippingInfo }
    >({
      query: (body) => ({ url: "payment/create", method: "POST", body }),
    }),
    placeOrder: build.mutation<Message & { orderId: string }, string>({
      query: (paymentIntentId) => ({
        url: "order/new",
        method: "POST",
        body: { paymentIntentId },
      }),
      invalidatesTags: ["Orders", "Products", "Stats"],
    }),

    // Orders
    myOrders: build.query<Order[], void>({
      query: () => "order/my",
      transformResponse: (res: { orders: Order[] }) => res.orders,
      providesTags: ["Orders"],
    }),
    allOrders: build.query<Order[], void>({
      query: () => "order/all",
      transformResponse: (res: { orders: Order[] }) => res.orders,
      providesTags: ["Orders"],
    }),
    order: build.query<Order, string>({
      query: (id) => `order/${encodeURIComponent(id)}`,
      transformResponse: (res: { order: Order }) => res.order,
      providesTags: ["Orders"],
    }),
    processOrder: build.mutation<Message, string>({
      query: (id) => ({ url: `order/${id}`, method: "PUT" }),
      invalidatesTags: ["Orders", "Stats"],
    }),
    cancelOrder: build.mutation<Message, string>({
      query: (id) => ({ url: `order/${id}/cancel`, method: "POST" }),
      invalidatesTags: ["Orders", "Products", "Stats"],
    }),
    deleteOrder: build.mutation<Message, string>({
      query: (id) => ({ url: `order/${id}`, method: "DELETE" }),
      invalidatesTags: ["Orders", "Stats"],
    }),

    // Coupons
    coupons: build.query<Coupon[], void>({
      query: () => "payment/coupon/all",
      transformResponse: (res: { coupons: Coupon[] }) => res.coupons,
      providesTags: ["Coupons"],
    }),
    coupon: build.query<Coupon, string>({
      query: (id) => `payment/coupon/${encodeURIComponent(id)}`,
      transformResponse: (res: { coupon: Coupon }) => res.coupon,
      providesTags: ["Coupons"],
    }),
    saveCoupon: build.mutation<Message, { id?: string; coupon: CouponInput }>({
      query: ({ id, coupon }) => ({
        url: `payment/coupon/${id ?? "new"}`,
        method: id ? "PUT" : "POST",
        body: coupon,
      }),
      invalidatesTags: ["Coupons"],
    }),
    deleteCoupon: build.mutation<Message, string>({
      query: (id) => ({ url: `payment/coupon/${id}`, method: "DELETE" }),
      invalidatesTags: ["Coupons"],
    }),

    // Dashboard
    stats: build.query<DashboardStats, void>({
      query: () => "dashboard/stats",
      transformResponse: (res: { stats: DashboardStats }) => res.stats,
      providesTags: ["Stats"],
    }),
    pieCharts: build.query<PieCharts, void>({
      query: () => "dashboard/pie",
      transformResponse: (res: { charts: PieCharts }) => res.charts,
      providesTags: ["Stats"],
    }),
    barCharts: build.query<BarCharts, void>({
      query: () => "dashboard/bar",
      transformResponse: (res: { charts: BarCharts }) => res.charts,
      providesTags: ["Stats"],
    }),
    lineCharts: build.query<LineCharts, void>({
      query: () => "dashboard/line",
      transformResponse: (res: { charts: LineCharts }) => res.charts,
      providesTags: ["Stats"],
    }),
  }),
});

export const {
  useAllOrdersQuery,
  useAllUsersQuery,
  useAdminProductsQuery,
  useBarChartsQuery,
  useCancelOrderMutation,
  useCategoriesQuery,
  useCouponQuery,
  useCouponsQuery,
  useDeleteCouponMutation,
  useDeleteOrderMutation,
  useDeleteProductMutation,
  useDeleteUserMutation,
  useLatestProductsQuery,
  useLineChartsQuery,
  useMyOrdersQuery,
  useOrderQuery,
  usePieChartsQuery,
  usePlaceOrderMutation,
  useProcessOrderMutation,
  useProductQuery,
  useQuoteQuery,
  useSaveCouponMutation,
  useSaveProductMutation,
  useSearchProductsQuery,
  useStartPaymentMutation,
  useStatsQuery,
} = api;
