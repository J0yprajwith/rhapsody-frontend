import {
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Store,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
import { logOut } from "../lib/account";
import { errorMessage } from "../lib/errors";
import { money, photoUrl, plural, title } from "../lib/format";
import { useCategoriesQuery } from "../redux/api";
import { cartValue } from "../redux/cart";
import { useAppSelector } from "../redux/store";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import Sheet from "./Sheet";

const CartButton = () => {
  const { count } = useCart();
  const value = useAppSelector((state) => cartValue(state.cart));
  return (
    <Link
      to="/cart"
      className={`cart-button ${count > 0 ? "has-items" : ""}`}
      aria-label={count > 0 ? `Cart, ${plural(count, "item")}, ${money(value)}` : "Cart, empty"}
    >
      <ShoppingCart aria-hidden="true" />
      {/* A new key restarts the little pop each time the total changes. */}
      {count > 0 ? <span key={value}>{money(value)}</span> : <span>Cart</span>}
    </Link>
  );
};

const SiteHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, status } = useAppSelector((state) => state.user);
  const { data: categories } = useCategoriesQuery();
  const close = () => setMenuOpen(false);

  const handleLogOut = async () => {
    close();
    try {
      await logOut();
      toast.success("You are logged out");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const accountLinks = (
    <>
      {user && (
        <NavLink to="/orders" onClick={close}>
          <Package aria-hidden="true" /> My orders
        </NavLink>
      )}
      {user?.role === "admin" && (
        <NavLink to="/admin" onClick={close}>
          <LayoutDashboard aria-hidden="true" /> Admin
        </NavLink>
      )}
      {user || status === "failed" ? (
        <button type="button" onClick={handleLogOut}>
          <LogOut aria-hidden="true" /> Log out
        </button>
      ) : (
        <NavLink to="/login" onClick={close}>
          <LogIn aria-hidden="true" /> Log in
        </NavLink>
      )}
    </>
  );

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="header-band">
        <div className="wrap header-top">
          <button
            type="button"
            className="icon-button menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <Logo />
          <SearchBox />
          <CartButton />
        </div>
      </div>
      <nav className="header-links" aria-label="Main">
        <div className="wrap">
          <button type="button" onClick={() => setMenuOpen(true)}>
            <LayoutGrid aria-hidden="true" /> Categories
          </button>
          <NavLink to="/search">
            <Store aria-hidden="true" /> All products
          </NavLink>
          <span className="spacer" />
          {accountLinks}
        </div>
      </nav>

      <Sheet open={menuOpen} onClose={close} title="Browse the store">
        <ul className="category-rows">
          <li>
            <Link to="/search" onClick={close}>
              <Store aria-hidden="true" />
              <span>All products</span>
            </Link>
          </li>
          {categories?.map(({ name, count, photos }) => (
            <li key={name}>
              <Link to={`/search?category=${encodeURIComponent(name)}`} onClick={close}>
                <img src={photoUrl(photos[0])} alt="" />
                <span>{title(name)}</span>
                <span className="pill">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <nav className="menu-account" aria-label="Account">
          {accountLinks}
        </nav>
      </Sheet>
    </header>
  );
};

export default SiteHeader;
