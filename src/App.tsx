import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useParams } from "react-router";
import CartPanel from "./components/CartPanel";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import SiteHeader from "./components/SiteHeader";
import { Loading } from "./components/States";
import { connect } from "./lib/account";
import { watchSignIn } from "./lib/auth";
import Home from "./pages/home";
import { useAppDispatch, useAppSelector } from "./redux/store";
import { signedOut } from "./redux/user";

const Search = lazy(() => import("./pages/search"));
const Product = lazy(() => import("./pages/product"));
const Cart = lazy(() => import("./pages/cart"));
const Shipping = lazy(() => import("./pages/shipping"));
const Pay = lazy(() => import("./pages/pay"));
const PayComplete = lazy(() => import("./pages/pay-complete"));
const Login = lazy(() => import("./pages/login"));
const Orders = lazy(() => import("./pages/orders"));
const OrderDetails = lazy(() => import("./pages/order-details"));
const NotFound = lazy(() => import("./pages/not-found"));

const AdminLayout = lazy(() => import("./pages/admin/layout"));
const Dashboard = lazy(() => import("./pages/admin/dashboard"));
const AdminProducts = lazy(() => import("./pages/admin/products"));
const ProductForm = lazy(() => import("./pages/admin/product-form"));
const AdminOrders = lazy(() => import("./pages/admin/orders"));
const AdminOrder = lazy(() => import("./pages/admin/order"));
const Customers = lazy(() => import("./pages/admin/customers"));
const Coupons = lazy(() => import("./pages/admin/coupons"));
const CouponForm = lazy(() => import("./pages/admin/coupon-form"));
const Reports = lazy(() => import("./pages/admin/reports"));

/** Follows Google's sign-in state for as long as the shop is open. */
const useSignInState = () => {
  const dispatch = useAppDispatch();
  useEffect(
    () =>
      watchSignIn((isSignedIn) => {
        if (isSignedIn) connect();
        else dispatch(signedOut());
      }),
    [dispatch]
  );
};

/** Products used to live at /:id. Old links still find them. */
const OldProductLink = () => {
  const { id = "" } = useParams();
  return /^[a-f\d]{24}$/i.test(id) ? <Navigate to={`/product/${id}`} replace /> : <NotFound />;
};

const PageFrame = ({ panel = false }: { panel?: boolean }) => {
  const location = useLocation();
  const showPanel = useAppSelector(({ cart }) => panel && cart.panelOpen && cart.items.length > 0);

  // Braces matter: newer browsers return a promise from scrollTo, and React
  // would take that for a cleanup function and crash on the next page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className={`page-frame ${showPanel ? "has-panel" : ""}`}>
      <main id="main" className="wrap">
        {/* A new key per page, so moving on also clears a crash. */}
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {showPanel && <CartPanel />}
    </div>
  );
};

const App = () => {
  useSignInState();

  return (
    <BrowserRouter>
      <SiteHeader />
      <Routes>
        <Route element={<PageFrame panel />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/product/:id" element={<Product />} />
        </Route>

        <Route element={<PageFrame />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/shipping" element={<Shipping />} />
            <Route path="/pay" element={<Pay />} />
            <Route path="/pay/complete" element={<PayComplete />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/order/:id" element={<OrderDetails />} />
          </Route>

          <Route element={<ProtectedRoute admin />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Navigate to="/admin" replace />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<ProductForm />} />
              <Route path="products/:id" element={<ProductForm />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/:id" element={<AdminOrder />} />
              <Route path="customers" element={<Customers />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="coupons/new" element={<CouponForm />} />
              <Route path="coupons/:id" element={<CouponForm />} />
              <Route path="reports" element={<Reports />} />
            </Route>
          </Route>

          <Route path="/:id" element={<OldProductLink />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Footer />
      <Toaster
        // Below the header, because forms and the cart keep buttons at the bottom.
        position="top-center"
        containerStyle={{ top: 132 }}
        toastOptions={{ className: "toast", duration: 4000 }}
      />
    </BrowserRouter>
  );
};

export default App;
