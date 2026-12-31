import {
  ChartColumn,
  LayoutDashboard,
  Package,
  ShoppingBasket,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Suspense } from "react";
import { NavLink, Outlet } from "react-router";
import { Loading } from "../../components/States";

const LINKS: [string, string, LucideIcon][] = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/orders", "Orders", Package],
  ["/admin/products", "Products", ShoppingBasket],
  ["/admin/customers", "Customers", Users],
  ["/admin/coupons", "Coupons", Tag],
  ["/admin/reports", "Reports", ChartColumn],
];

const AdminLayout = () => (
  <div className="admin">
    <nav aria-label="Admin">
      {LINKS.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end={to === "/admin"}>
          <Icon aria-hidden="true" /> {label}
        </NavLink>
      ))}
    </nav>
    <div className="admin-page">
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </div>
  </div>
);

export default AdminLayout;
