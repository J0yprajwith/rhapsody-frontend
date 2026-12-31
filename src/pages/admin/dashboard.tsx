import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { MonthBars, ShareBars } from "../../components/Charts";
import { StatusPill } from "../../components/Order";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { lastMonths, money, orderNumber, photoUrl, plural, shortMoney, title } from "../../lib/format";
import { useStatsQuery } from "../../redux/api";

const Stat = ({ label, value, change }: { label: string; value: string; change: number }) => (
  <article className="stat">
    <p>{label}</p>
    <strong>{value}</strong>
    <span className={change > 0 ? "is-up" : change < 0 ? "is-down" : ""}>
      {change > 0 && <TrendingUp aria-hidden="true" />}
      {change < 0 && <TrendingDown aria-hidden="true" />}
      {change === 0
        ? "Same as last month"
        : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}% on last month`}
    </span>
  </article>
);

const Dashboard = () => {
  useTitle("Dashboard");
  const { data: stats, isLoading, error, refetch } = useStatsQuery();

  if (isLoading) return <Loading label="Adding up the numbers" />;
  if (!stats) return <ErrorState error={error} onRetry={refetch} />;

  const { count, changePercent, chart, categories, userRatio, latestOrders, lowStock } = stats;
  const months = lastMonths(6);

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <Stat label="Revenue" value={money(count.revenue)} change={changePercent.revenue} />
        <Stat label="Orders" value={count.order.toLocaleString("en-IN")} change={changePercent.order} />
        <Stat label="Customers" value={count.user.toLocaleString("en-IN")} change={changePercent.user} />
        <Stat label="Products" value={count.product.toLocaleString("en-IN")} change={changePercent.product} />
      </div>
      <p className="muted">
        The arrows compare what was added this month so far with all of last month.
      </p>

      <div className="chart-grid">
        <MonthBars title="Revenue" labels={months} values={chart.revenue} format={money} short={shortMoney} />
        <MonthBars title="Orders" labels={months} values={chart.order} />
      </div>

      <div className="chart-grid">
        <section className="outlined">
          <header className="section-title">
            <h2>Latest orders</h2>
            <Link to="/admin/orders" className="button button-small">
              See all <ArrowRight aria-hidden="true" />
            </Link>
          </header>
          {latestOrders.length === 0 && <p className="muted">No orders yet.</p>}
          <ul className="mini-list">
            {latestOrders.map((order) => (
              <li key={order._id}>
                <div>
                  <Link to={`/admin/orders/${order._id}`}>{order.customer}</Link>
                  <p>
                    {orderNumber(order._id)}, {plural(order.quantity, "item")}
                  </p>
                </div>
                <StatusPill status={order.status} />
                <strong>{money(order.amount)}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className="outlined">
          <header className="section-title">
            <h2>Running low</h2>
          </header>
          {lowStock.length === 0 && <p className="muted">Everything is well stocked.</p>}
          <ul className="mini-list">
            {lowStock.map((product) => (
              <li key={product._id}>
                <img src={photoUrl(product.photo)} alt="" />
                <div>
                  <Link to={`/admin/products/${product._id}`}>{product.name}</Link>
                </div>
                <span className={`pill ${product.stock < 1 ? "pill-error" : "pill-amber"}`}>
                  {product.stock < 1 ? "Sold out" : `${product.stock} left`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="chart-grid">
        <ShareBars
          title="Products by category"
          rows={categories.map((row) => ({ label: title(row.name), value: row.count }))}
        />
        <ShareBars
          title="Customers by gender"
          rows={[
            { label: "Female", value: userRatio.female },
            { label: "Male", value: userRatio.male },
            { label: "Other", value: userRatio.other },
            { label: "Not shared", value: userRatio.unknown },
          ]}
        />
      </div>
    </>
  );
};

export default Dashboard;
