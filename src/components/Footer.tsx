import { Link } from "react-router";
import { title } from "../lib/format";
import { useCategoriesQuery } from "../redux/api";
import { useAppSelector } from "../redux/store";

const Footer = () => {
  const { data: categories } = useCategoriesQuery();
  const user = useAppSelector((state) => state.user.user);

  return (
    <footer className="site-footer">
      <div className="wrap">
        <section>
          <h2>Shop</h2>
          <ul>
            <li>
              <Link to="/search">All products</Link>
            </li>
            {categories?.slice(0, 5).map(({ name }) => (
              <li key={name}>
                <Link to={`/search?category=${encodeURIComponent(name)}`}>{title(name)}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Your account</h2>
          <ul>
            <li>{user ? <Link to="/orders">My orders</Link> : <Link to="/login">Log in</Link>}</li>
            <li>
              <Link to="/cart">Cart</Link>
            </li>
          </ul>
        </section>
        <section>
          <h2>Good to know</h2>
          <p>Delivery is ₹200, and free above ₹1,000.</p>
          <p>Cancel any time before your order ships and get your money back.</p>
        </section>
      </div>
      <div className="footer-strip">
        <div className="wrap">
          <span>Rhapsody, a portfolio project by Joy Prajwith</span>
          <a href="https://github.com/J0yprajwith/rhapsody-frontend">Code on GitHub</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
