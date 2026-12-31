import { MonthBars, ShareBars } from "../../components/Charts";
import { ErrorState, Loading } from "../../components/States";
import { useTitle } from "../../hooks/useTitle";
import { lastMonths, money, shortMoney, title } from "../../lib/format";
import type { BarCharts, LineCharts } from "../../lib/types";
import { useBarChartsQuery, useLineChartsQuery, usePieChartsQuery } from "../../redux/api";

/** The same figures as the charts, for reading, copying or a screen reader. */
const NumbersTable = ({ line, bar }: { line: LineCharts; bar: BarCharts }) => (
  <details className="numbers">
    <summary>Show the monthly numbers as a table</summary>
    <div className="data-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col" className="is-numeric">Revenue</th>
            <th scope="col" className="is-numeric">Orders</th>
            <th scope="col" className="is-numeric">Discounts</th>
            <th scope="col" className="is-numeric">New customers</th>
            <th scope="col" className="is-numeric">New products</th>
          </tr>
        </thead>
        <tbody>
          {lastMonths(12).map((month, index) => (
            <tr key={month}>
              <td data-label="Month">{month}</td>
              <td data-label="Revenue" className="is-numeric">{money(line.revenue[index])}</td>
              <td data-label="Orders" className="is-numeric">{bar.orders[index]}</td>
              <td data-label="Discounts" className="is-numeric">{money(line.discount[index])}</td>
              <td data-label="New customers" className="is-numeric">{line.users[index]}</td>
              <td data-label="New products" className="is-numeric">{line.products[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

const Reports = () => {
  useTitle("Reports");
  const line = useLineChartsQuery();
  const bar = useBarChartsQuery();
  const pie = usePieChartsQuery();

  if (line.isLoading || bar.isLoading || pie.isLoading) return <Loading label="Building reports" />;
  if (!line.data || !bar.data || !pie.data)
    return (
      <ErrorState
        error={line.error ?? bar.error ?? pie.error}
        onRetry={() => {
          line.refetch();
          bar.refetch();
          pie.refetch();
        }}
      />
    );

  const year = lastMonths(12);
  const { orderStatus, stock, revenue, ages, roles, categories } = pie.data;

  return (
    <>
      <h1>Reports</h1>
      <h2>The last 12 months</h2>
      <div className="chart-grid">
        <MonthBars title="Revenue" labels={year} values={line.data.revenue} format={money} short={shortMoney} />
        <MonthBars title="Orders" labels={year} values={bar.data.orders} />
        <MonthBars title="New customers" labels={year} values={line.data.users} />
        <MonthBars title="Discounts given" labels={year} values={line.data.discount} format={money} short={shortMoney} />
      </div>
      <NumbersTable line={line.data} bar={bar.data} />

      <h2>How it splits</h2>
      <div className="chart-grid">
        <ShareBars
          title="What the money was for"
          format={money}
          rows={[
            { label: "Products", value: revenue.products },
            { label: "Tax", value: revenue.tax },
            { label: "Delivery", value: revenue.delivery },
          ]}
        />
        <ShareBars
          title="Orders by status"
          rows={[
            { label: "Processing", value: orderStatus.processing },
            { label: "Shipped", value: orderStatus.shipped },
            { label: "Delivered", value: orderStatus.delivered },
            { label: "Cancelled", value: orderStatus.cancelled },
          ]}
        />
        <ShareBars
          title="Products by category"
          rows={categories.map((row) => ({ label: title(row.name), value: row.count }))}
        />
        <ShareBars
          title="Product stock"
          rows={[
            { label: "In stock", value: stock.inStock },
            { label: "Sold out", value: stock.soldOut },
          ]}
        />
        <ShareBars
          title="Customers by age"
          rows={[
            { label: "Under 20", value: ages.under20 },
            { label: "20 to 39", value: ages.from20to39 },
            { label: "40 and over", value: ages.over40 },
            { label: "Not shared", value: ages.unknown },
          ]}
        />
        <ShareBars
          title="Accounts"
          rows={[
            { label: "Customers", value: roles.customer },
            { label: "Admins", value: roles.admin },
          ]}
        />
      </div>
    </>
  );
};

export default Reports;
